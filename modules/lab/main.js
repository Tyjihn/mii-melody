import gl from "../gl.js";
import { vec3, mat4, quat, glMatrix } from "../cs380/gl-matrix.js";

import * as cs380 from "../cs380/cs380.js";

import { BandCharacter } from "./BandCharacter.js";
import { Keyboard } from "./Keyboard.js";
import { Drums } from "./Drums.js";
import { Microphone } from "./Microphone.js";
import { Conductor } from "./Conductor.js";
import { Speaker } from "./Speaker.js";
import { SimpleShader } from "../simple_shader.js";
import { SpeakerShader } from "../speaker_shader.js";
import { ScreenShader } from "../screen_shader.js";
import { ScreenDisplayShader } from "../screen_display_shader.js";
import { LightType, Light, ToonShader, InstrumentToonShader } from "../toon.js";
import { Skybox, SkyboxShader } from "../skybox_shader.js";
import { PipFeed } from "./PipFeed.js";

export default class MiiStageApp extends cs380.BaseApp {
  async initialize() {
    // Basic setup for camera
    const { width, height } = gl.canvas.getBoundingClientRect();
    const aspectRatio = width / height;
    this.camera = new cs380.Camera();
    vec3.set(this.camera.transform.localPosition, 0, 19, 7);
    mat4.perspective(
      this.camera.projectionMatrix,
      glMatrix.toRadian(45),
      aspectRatio,
      0.01,
      100
    );

    this.thingsToClear = [];

    const orbitControlCenter = vec3.fromValues(0, 5, -4); // Stage center
    this.simpleOrbitControl = new cs380.utils.SimpleOrbitControl(
      this.camera,
      orbitControlCenter
    );
    this.thingsToClear.push(this.simpleOrbitControl);

    this.simpleOrbitControl.altitude = 1.3; // Angle camera from top

    // Orbit
    this.orbitMode = false;
    this.orbitTime = 0;
    this.orbitSpeed = 0.4;
    this.orbitArc = Math.PI / 4;
    this.stageCenter = vec3.fromValues(0, 5, -4);

    // Singer-centered camera: follows the current singer (keeps the last one when silent)
    this.singerCamMode = false;

    // Shaders
    const simpleShader = await cs380.buildShader(SimpleShader);
    const speakerShader = await cs380.buildShader(SpeakerShader);
    const screenShader = await cs380.buildShader(ScreenShader);
    const screenDisplayShader = await cs380.buildShader(ScreenDisplayShader);
    const toonShader = await cs380.buildShader(ToonShader);
    const instrumentToonShader = await cs380.buildShader(InstrumentToonShader);
    this.thingsToClear.push(simpleShader, speakerShader, screenShader, screenDisplayShader, toonShader, instrumentToonShader);

    // Lights
    this.lights = [];
    const lightDir = vec3.create();
    const ambientLight = new Light();
    ambientLight.type = LightType.AMBIENT;
    ambientLight.illuminance = vec3.fromValues(0.22, 0.22, 0.22);
    this.lights.push(ambientLight);

    const mainLight = new Light();
    vec3.set(lightDir, 0, -0.4, -1);
    mainLight.type = LightType.DIRECTIONAL;
    mainLight.illuminance = vec3.fromValues(0.55, 0.55, 0.55);
    mainLight.transform.lookAt(lightDir);
    this.lights.push(mainLight);

    const backLight = new Light();
    vec3.set(lightDir, 0, -1, 0.2);
    backLight.type = LightType.DIRECTIONAL;
    backLight.illuminance = vec3.fromValues(0.28, 0.3, 0.34);
    backLight.transform.lookAt(lightDir);
    this.lights.push(backLight);

    const leftLight = new Light();
    leftLight.type = LightType.DIRECTIONAL;
    leftLight.illuminance = vec3.fromValues(0.3, 0.3, 0.3);
    vec3.set(lightDir, 0.7, -0.3, -0.7);
    leftLight.transform.lookAt(lightDir);
    this.lights.push(leftLight);

    const rightLight = new Light();
    rightLight.type = LightType.DIRECTIONAL;
    rightLight.illuminance = vec3.fromValues(0.3, 0.3, 0.3);
    vec3.set(lightDir, -0.7, -0.3, -0.7);
    rightLight.transform.lookAt(lightDir);
    this.lights.push(rightLight);

    // Initialize picking shader & buffer
    this.pickingShader = await cs380.buildShader(cs380.PickingShader);
    this.pickingBuffer = new cs380.PickingBuffer();
    this.pickingBuffer.initialize(width, height);
    this.thingsToClear.push(this.pickingShader, this.pickingBuffer);

    // Initialize meshes
    const cubeMeshData = cs380.primitives.generateCube();
    const sphereMeshData = cs380.primitives.generateSphere();
    const quarterSphereMeshData = cs380.primitives.generateQuarterSphere();
    const coneMeshData = cs380.primitives.generateCone();
    const cylinderMeshData = cs380.primitives.generateCylinder();
    const cylinderMeshData2 = cs380.primitives.generateCylinder(35);
    const frustumMeshData = cs380.primitives.generateCircleFrustum(16, 0.2, 0.185, 0.5);
    const rectFrustumData = cs380.primitives.generateRectFrustum(0.7, 0.7, 0.7, 1, 1);
    const hairBaseData = cs380.primitives.generateHairBase();
    const planeMeshData = cs380.primitives.generatePlane(1, 1);

    const cubeMesh = cs380.Mesh.fromData(cubeMeshData);
    const sphereMesh = cs380.Mesh.fromData(sphereMeshData);
    const quarterSphereMesh = cs380.Mesh.fromData(quarterSphereMeshData);
    const coneMesh = cs380.Mesh.fromData(coneMeshData);
    const cylinderMesh = cs380.Mesh.fromData(cylinderMeshData);
    const cylinderMesh2 = cs380.Mesh.fromData(cylinderMeshData2);
    const frustumMesh = cs380.Mesh.fromData(frustumMeshData);
    const rectFrustumMesh = cs380.Mesh.fromData(rectFrustumData);
    const hairBaseMesh = cs380.Mesh.fromData(hairBaseData);
    const planeMesh = cs380.Mesh.fromData(planeMeshData);
    this.thingsToClear.push(cubeMesh, sphereMesh, quarterSphereMesh, coneMesh,
      cylinderMesh,cylinderMesh2, frustumMesh, rectFrustumMesh, hairBaseMesh, planeMesh);

    const meshes = {
      cube: cubeMesh,
      sphere: sphereMesh,
      quarterSphere: quarterSphereMesh,
      cone: coneMesh,
      cylinder: cylinderMesh,
      frustum: frustumMesh,
      rectFrustum: rectFrustumMesh,
      hairBase: hairBaseMesh
    };

    const meshLoaderResult = await cs380.MeshLoader.load({
      guitar: "resources/models/ElectricGuitar.obj",
    });

    const guitarMesh = cs380.Mesh.fromData(meshLoaderResult.guitar);
    this.thingsToClear.push(guitarMesh);

    const textureImgs = await cs380.TextureLoader.load({
      guitar: "resources/models/ElectricGuitar_BaseColor.png",
    });
    this.guitarTexture = new cs380.Texture();
    this.guitarTexture.initialize(textureImgs.guitar);
    this.thingsToClear.push(this.guitarTexture);

    // Skybox
    const skyboxImgs = await cs380.TextureLoader.load({
      posX: "resources/skybox/right.png",
      negX: "resources/skybox/left.png",
      posY: "resources/skybox/top.png",
      negY: "resources/skybox/bottom.png",
      posZ: "resources/skybox/front.png",
      negZ: "resources/skybox/back.png",
    });
    const skyboxCubemap = new cs380.Cubemap();
    this.thingsToClear.push(skyboxCubemap);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    skyboxCubemap.initialize([
      [gl.TEXTURE_CUBE_MAP_POSITIVE_X, skyboxImgs.posX],
      [gl.TEXTURE_CUBE_MAP_NEGATIVE_X, skyboxImgs.negX],
      [gl.TEXTURE_CUBE_MAP_POSITIVE_Y, skyboxImgs.posY],
      [gl.TEXTURE_CUBE_MAP_NEGATIVE_Y, skyboxImgs.negY],
      [gl.TEXTURE_CUBE_MAP_POSITIVE_Z, skyboxImgs.posZ],
      [gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, skyboxImgs.negZ],
    ]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const skyboxShader = await cs380.buildShader(SkyboxShader);
    this.thingsToClear.push(skyboxShader);
    this.skybox = new Skybox(cubeMesh, skyboxShader);
    this.skybox.uniforms.mainTexture = skyboxCubemap.id;

    // Initialize objects
    this.objToRender = [];
    this.pickedObj = null;
    this.keySelectObj = null;

    this.stageBase = new cs380.RenderObject(cylinderMesh2, simpleShader);
    this.stageScreen = new cs380.RenderObject(cubeMesh, screenShader);
    this.drummerPlatform = new cs380.RenderObject(cylinderMesh2, simpleShader);
    this.objToRender.push(this.stageBase, this.stageScreen, this.drummerPlatform);

    // PIP
    this.pipFeed = new PipFeed(512, 384);
    this.thingsToClear.push(this.pipFeed);
    this.pipScreenLeft = new cs380.RenderObject(planeMesh, screenDisplayShader);
    this.pipScreenRight = new cs380.RenderObject(planeMesh, screenDisplayShader);
    this.pipScreens = [this.pipScreenLeft, this.pipScreenRight];
    for (const s of this.pipScreens) s.uniforms.mainTexture = this.pipFeed.colorTexture;

    this.speakerLeft = new Speaker(meshes, instrumentToonShader, speakerShader, this.lights);
    this.speakerRight = new Speaker(meshes, instrumentToonShader, speakerShader, this.lights);
    this.speakers = [this.speakerLeft, this.speakerRight];
    for (const sp of this.speakers) {
      for (const o of sp.parts) this.objToRender.push(o);
    }


    // Characters
    this.guitarist   = new BandCharacter(meshes, toonShader, this.lights);
    this.bassist     = new BandCharacter(meshes, toonShader, this.lights);
    this.keyboardist = new BandCharacter(meshes, toonShader, this.lights);
    this.drummer     = new BandCharacter(meshes, toonShader, this.lights);

    this.characters = [this.guitarist, this.bassist, this.keyboardist, this.drummer];

    for (const char of this.characters) {
      for (const obj of char.objects) {
        this.objToRender.push(obj);
      }
    }

    // Instruments
    this.guitar = new cs380.RenderObject(guitarMesh, instrumentToonShader);
    this.guitar.uniforms.lights = this.lights;
    this.guitar.uniforms.mainTexture = this.guitarTexture.id;
    this.bass = new cs380.RenderObject(guitarMesh, instrumentToonShader);
    this.bass.uniforms.lights = this.lights;
    this.bass.uniforms.mainTexture = this.guitarTexture.id;

    this.keyboard = new Keyboard(meshes, instrumentToonShader, this.lights);
    this.drums = new Drums(meshes, instrumentToonShader, this.lights);

    this.mics = [
      new Microphone(meshes, instrumentToonShader, this.lights),
      new Microphone(meshes, instrumentToonShader, this.lights),
      new Microphone(meshes, instrumentToonShader, this.lights),
    ];

    this.objToRender.push(this.guitar, this.bass);
    for (const inst of [this.keyboard, this.drums, ...this.mics]) {
      for (const o of inst.parts) {
        this.objToRender.push(o);
      }
    }

    // Initialize all components
    const initObj = (obj, pos = null, scale = null) => {
      if (pos != null)
        vec3.set(obj.transform.localPosition, ...pos);
      if (scale != null)
        vec3.set(obj.transform.localScale, ...scale);
    };

    const rotationFuncs = {
      x: quat.rotateX,
      y: quat.rotateY,
      z: quat.rotateZ,
    };

    function rotObj(obj, ...rotations) {
      quat.identity(obj.transform.localRotation);
      for (const [axis, delta] of rotations) {
        const q = quat.create();
        const rotate = rotationFuncs[axis];
        if (rotate) rotate(q, q, delta);
        quat.multiply(obj.transform.localRotation, q, obj.transform.localRotation);
      }
    }

    // Initialize Stage Elements
    initObj(this.stageBase, [0, 0, -5], [10, 5, 10]);
    this.stageBase.uniforms.mainColor = vec3.fromValues(0.05, 0.05, 0.05);
    initObj(this.drummerPlatform, [0, 5, -8], [2.8, 1, 2.8]);
    this.drummerPlatform.uniforms.mainColor = vec3.fromValues(0.05, 0.05, 0.05);
    initObj(this.stageScreen, [0, 10, -12.5], [12.5, 8, 0.25]);
    this.stageScreen.uniforms.aspect = 12.5 / 8;

    // PIP Screens
    const placePipScreen = (screen, x, toe) => {
      initObj(screen, [x, 10, -12], [6, 4.5, 1]);
      quat.identity(screen.transform.localRotation);
      quat.rotateY(screen.transform.localRotation, screen.transform.localRotation, Math.PI + toe);
    };
    placePipScreen(this.pipScreenLeft, -9.5, 0.4);
    placePipScreen(this.pipScreenRight, 9.5, -0.4);

    // Speakers
    this.speakerLeft.setPos(-6.8, 5, -8);
    this.speakerLeft.setScale(0.7);
    this.speakerRight.setPos(6.8, 5, -8);
    this.speakerRight.setScale(0.7);

    // Instruments
    initObj(this.guitar, [-0.06, 0.05, -1.05], [0.07, 0.07, 0.07]);
    rotObj(this.guitar, ['x', Math.PI / 2], ['z', -Math.PI / 6]);
    this.guitar.transform.setParent(this.guitarist.lHand.transform);

    initObj(this.bass, [-0.02, 0.05, -1.1], [0.07, 0.07, 0.07]);
    rotObj(this.bass, ['x', Math.PI / 2], ['z', -Math.PI / 6]);
    this.bass.transform.setParent(this.bassist.lHand.transform);

    this.rStick = new cs380.RenderObject(cylinderMesh, instrumentToonShader);
    this.lStick = new cs380.RenderObject(cylinderMesh, instrumentToonShader);
    for (const stick of [this.rStick, this.lStick]) {
      stick.uniforms.lights = this.lights;
      stick.uniforms.mainColor = vec3.fromValues(0.6, 0.4, 0.2);
      initObj(stick, [0, 0, 0.01], [0.015, 0.3, 0.015]);
      rotObj(stick, ['x', Math.PI / 2 + 0.6], ['z', -Math.PI / 6]);
      this.objToRender.push(stick);
    }
    this.rStick.transform.setParent(this.drummer.rHand.transform);
    this.lStick.transform.setParent(this.drummer.lHand.transform);

    this.keyboard.setPos(0, 5.6, -2.45);
    this.drums.setPos(0, 6, -7.4);
    this.drums.setScale(1.75);

    // Characters
    this.guitarist.setPos(-5, 5, -3);
    this.bassist.setPos(5, 5, -3);
    this.keyboardist.setPos(0, 5, -2.9);
    this.drummer.setPos(0, 6.3, -8.4);

    this.guitarist.setHairstyle(2);
    this.bassist.setHairstyle(1);
    this.keyboardist.setHairstyle(0);
    this.drummer.setHairstyle(3);

    this.guitarist.setShirtColor([0.1, 0.1, 0.8]);
    this.bassist.setShirtColor([0.1, 0.6, 0.1]);
    this.keyboardist.setShirtColor([0.55, 0.1, 0.75]);
    this.drummer.setShirtColor([0.8, 0.1, 0.1]);

    this.guitarist.setHairColor([0.05, 0.05, 0.05]);
    this.bassist.setHairColor([0.55, 0.28, 0.05]);
    this.keyboardist.setHairColor([0.8, 0.7, 0.1]);
    this.drummer.setHairColor([0.12, 0.04, 0.04]);

    this.guitarist.setPantsColor([0.22, 0.34, 0.55]);
    this.bassist.setPantsColor([0.22, 0.34, 0.55]);
    this.keyboardist.setPantsColor([0.15, 0.05, 0.25]);
    this.drummer.setPantsColor([0.08, 0.08, 0.08]);

    this.guitarist.setGuitaristPose();
    this.bassist.setBassistPose();
    this.keyboardist.setKeyboardistPose();
    this.drummer.setDrummerPose();
    
    const MIC_S = 1.4;
    const micPlace = [
      [-5, 3.9, -2, Math.PI],
      [ 5, 3.9, -2, Math.PI],
      [ 0, 3.9, -1.9, Math.PI]
    ];
    for (let i = 0; i < this.mics.length; i++) {
      const [x, y, z, yaw] = micPlace[i];
      this.mics[i].setScale(MIC_S);
      this.mics[i].setYaw(yaw);
      this.mics[i].setPos(x, y, z);
    }

    // PickableObject
    this.pickGroups = [
      { id: 1, character: this.guitarist,   parts: [...this.guitarist.objects] },
      { id: 2, character: this.bassist,     parts: [...this.bassist.objects] },
      { id: 3, character: this.keyboardist, parts: [...this.keyboardist.objects] },
      { id: 4, character: this.drummer,     parts: [...this.drummer.objects] },
    ];
    for (const g of this.pickGroups) {
      const r = (g.id >> 16) / 255;
      const gg = ((g.id & 0xffff) >> 8) / 255;
      const b = (g.id & 0xff) / 255;
      const pid = vec3.fromValues(r, gg, b);
      for (const p of g.parts) p.uniforms.pickingID = pid;
    }

    // Music
    this.conductor = new Conductor({ bpm: 80, audioFilepath: "resources/audio/happy.mp3" });
    this.thingsToClear.push(this.conductor);

    // Event listener for interactions
    this.handleKeyDown = (e) => {
      if (e.repeat) return;
      this.onKeyDown(e.key);
    };
    this.handleMouseDown = (e) => {
      if (e.button !== 0) return;
      this.onMouseDown(e);
    };

    document.addEventListener("keydown", this.handleKeyDown);
    gl.canvas.addEventListener("mousedown", this.handleMouseDown);

    document.getElementById("settings").innerHTML = `
      <h3>Mii Stage - Interactive Band</h3>
      <ul>
        <li><strong>Click</strong> a character (or press <strong>1-4</strong>) to focus the camera on them</li>
        <li><strong>Drag</strong> to orbit / <strong>Scroll</strong> to zoom</li>
        <li><strong>P</strong>: Play/Pause the music</li>
      </ul>
      <button id="orbit-toggle">Orbit</button>
      <button id="singer-toggle">Singer Centered</button>
      <div>
        <label for="volume-slider">Music Volume</label>
        <input type="range" min="0" max="1" step="0.01" value="0.8" id="volume-slider">
      </div>
    `;

    // Orbit + Singer-Centered are mutually exclusive camera modes.
    const orbitBtn = document.getElementById("orbit-toggle");
    const singerBtn = document.getElementById("singer-toggle");

    // Orbit button: sweep the camera in a semicircle around the stage center.
    orbitBtn.addEventListener("click", () => {
      this.orbitMode = !this.orbitMode;
      if (this.orbitMode) {
        this.orbitTime = 0; // (re)start the sweep from the front
        this.singerCamMode = false; // mutually exclusive
        singerBtn.textContent = "Singer Centered";
      }
      orbitBtn.textContent = this.orbitMode ? "Orbit: On" : "Orbit";
    });

    // Singer-Centered button: keep the camera on the current singer; when nobody is
    // singing, stay on the previous singer (unlike the PIP feed, which goes blank).
    singerBtn.addEventListener("click", () => {
      this.singerCamMode = !this.singerCamMode;
      if (this.singerCamMode) {
        this.orbitMode = false; // mutually exclusive
        orbitBtn.textContent = "Orbit";
      }
      singerBtn.textContent = this.singerCamMode ? "Singer Centered: On" : "Singer Centered";
    });

    // Volume slider: controls the music playback volume (0..1).
    const volumeSlider = document.getElementById("volume-slider");
    const applyVolume = () => this.conductor.setVolume(parseFloat(volumeSlider.value));
    volumeSlider.addEventListener("input", applyVolume);
    applyVolume(); // apply the initial slider value

    // GL settings
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CCW);
  }

  onKeyDown(key) {
    console.log(`key down: ${key}`);

    // Play/Pause music
    if (key === "p" || key === "P") {
      this.conductor.toggle();
      return;
    }

    // Number keys 1-4: focus the camera on a character (same as clicking them).
    if (key >= "1" && key <= "4") {
      this.pickedObj = this.characters[parseInt(key, 10) - 1];
      return;
    }

    if (!this.keySelectObj) return;
  }

  onMouseDown(e) {
    const { left, bottom } = gl.canvas.getBoundingClientRect();
    const x = e.clientX - left;
    const y = bottom - e.clientY;

    const index = this.pickingBuffer.pick(x, y);

    console.log(`onMouseDown() got index ${index}`);

    // Picking ID
    const hit = this.pickGroups.find((g) => g.id === index);
    if (hit) this.pickedObj = hit.character;
  }

  finalize() {
    document.removeEventListener("keydown", this.handleKeyDown);
    gl.canvas.removeEventListener("mousedown", this.handleMouseDown);
    this.thingsToClear.forEach((it) => it.finalize());
  }

  update(elapsed, dt)
  {
    // Music Logic
    this.conductor.update(dt);
    for (let i = 0; i < this.characters.length; i++)
        this.characters[i].animate(this.conductor, i);

    const screenTime = elapsed;
    const screenBeat = this.conductor.running ? this.conductor.beatPulse : 0.0;
    const screenIntensity = this.conductor.intensity;
    const screenTargets = [
      this.stageScreen,
      this.speakerLeft.driver,
      this.speakerRight.driver,
    ];
    for (const o of screenTargets) {
      o.uniforms.time = screenTime;
      o.uniforms.beatPulse = screenBeat;
      o.uniforms.intensity = screenIntensity;
    }

    // Camera - Orbit / Singer-centered / PickedObject
    if (this.orbitMode)
    {
      this.orbitTime += dt;
      this.simpleOrbitControl.azimuth =
        Math.PI / 2 + this.orbitArc * Math.sin(this.orbitTime * this.orbitSpeed);
      vec3.copy(this.simpleOrbitControl.center, this.stageCenter);
    } else
    {
      if (this.singerCamMode) {
        // Follow the current singer; if nobody is singing, keep the previous one
        // (so pickedObj is left untouched when no one sings).
        for (let i = 0; i < this.characters.length; i++) {
          if (this.conductor.running && this.conductor.isSinging(i)) {
            this.pickedObj = this.characters[i];
            break;
          }
        }
      }
      if (this.pickedObj)
      {
        const p = this.pickedObj.root.localPosition;
        vec3.set(this.simpleOrbitControl.center, p[0], p[1], p[2]);
      }
    }

    this.simpleOrbitControl.update(dt);

    // PIP feed
    let singerIdx = -1;
    if (this.conductor.running) {
      for (let i = 0; i < this.characters.length; i++) {
        if (this.conductor.isSinging(i)) { singerIdx = i; break; }
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pipFeed.framebuffer.fbo);
    gl.viewport(0, 0, this.pipFeed.width, this.pipFeed.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearDepth(1.0);
    
    if (singerIdx >= 0)
    {
      this.pipFeed.aimAt(this.characters[singerIdx]);
      gl.clearColor(0.95, 0.95, 1.0, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.skybox.render(this.pipFeed.camera);
      for (const obj of this.objToRender) obj.render(this.pipFeed.camera);
    } else
    {
      gl.clearColor(0.02, 0.02, 0.04, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

    // Render picking information
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pickingBuffer.fbo);
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    for (const g of this.pickGroups) {
      for (const p of g.parts) p.render(this.camera, this.pickingShader);
    }

    // Render scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0.95, 0.95, 1.0, 1.0);
    gl.clearDepth(1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    this.skybox.render(this.camera);

    for (const obj of this.objToRender) {
      obj.render(this.camera);
    }

    this.pipScreenLeft.render(this.camera);
    this.pipScreenRight.render(this.camera);
  }
}
