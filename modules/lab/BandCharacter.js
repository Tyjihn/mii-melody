import gl from "../gl.js";
import { vec3, mat4, quat, glMatrix } from "../cs380/gl-matrix.js";

import * as cs380 from "../cs380/cs380.js";

import { LightType, Light, ToonShader } from "../toon.js";

export class BandCharacter {
  constructor(meshes, shader, lights) {
    // Root
    this.root = new cs380.Transform();
    // Head
    this.head = new cs380.RenderObject(meshes.sphere, shader);
    this.collarbone = new cs380.RenderObject(meshes.cone, shader);
    this.neck = new cs380.RenderObject(meshes.cylinder, shader);
    // Face
    this.rightEye = new cs380.RenderObject(meshes.cube, shader);
    this.leftEye = new cs380.RenderObject(meshes.cube, shader);
    this.mouth = new cs380.RenderObject(meshes.cylinder, shader);
    this.rBrow = new cs380.RenderObject(meshes.cube, shader);
    this.lBrow = new cs380.RenderObject(meshes.cube, shader);
    this.rEar = new cs380.RenderObject(meshes.sphere, shader);
    this.lEar = new cs380.RenderObject(meshes.sphere, shader);
    // Body
    this.body = new cs380.RenderObject(meshes.frustum, shader);
    this.pelvis = new cs380.RenderObject(meshes.cube, shader);
    // Arms
    this.rShoulder = new cs380.RenderObject(meshes.sphere, shader);
    this.rUpperArm = new cs380.RenderObject(meshes.cylinder, shader);
    this.rElbow = new cs380.RenderObject(meshes.sphere, shader);
    this.rLowerArm = new cs380.RenderObject(meshes.cylinder, shader);
    this.rWrist = new cs380.RenderObject(meshes.sphere, shader);
    this.rHand = new cs380.RenderObject(meshes.rectFrustum, shader);
    this.rFingers = new cs380.RenderObject(meshes.cube, shader);

    this.lShoulder = new cs380.RenderObject(meshes.sphere, shader);
    this.lUpperArm = new cs380.RenderObject(meshes.cylinder, shader);
    this.lElbow = new cs380.RenderObject(meshes.sphere, shader);
    this.lLowerArm = new cs380.RenderObject(meshes.cylinder, shader);
    this.lWrist = new cs380.RenderObject(meshes.sphere, shader);
    this.lHand = new cs380.RenderObject(meshes.rectFrustum, shader);
    this.lFingers = new cs380.RenderObject(meshes.cube, shader);
    // Legs
    this.rHip = new cs380.RenderObject(meshes.sphere, shader);
    this.rUpperLeg = new cs380.RenderObject(meshes.cylinder, shader);
    this.rKnee = new cs380.RenderObject(meshes.sphere, shader);
    this.rLowerLeg = new cs380.RenderObject(meshes.cylinder, shader);
    this.rAnkle = new cs380.RenderObject(meshes.sphere, shader);
    this.rFoot = new cs380.RenderObject(meshes.cube, shader);

    this.lHip = new cs380.RenderObject(meshes.sphere, shader);
    this.lUpperLeg = new cs380.RenderObject(meshes.cylinder, shader);
    this.lKnee = new cs380.RenderObject(meshes.sphere, shader);
    this.lLowerLeg = new cs380.RenderObject(meshes.cylinder, shader);
    this.lAnkle = new cs380.RenderObject(meshes.sphere, shader);
    this.lFoot = new cs380.RenderObject(meshes.cube, shader);

    // Components
    this.objects = [
      this.head, this.neck, this.collarbone,
      this.rightEye, this.leftEye, this.mouth, this.rBrow, this.lBrow, this.rEar, this.lEar,
      this.body, this.pelvis,
      this.rShoulder, this.rUpperArm, this.rElbow, this.rLowerArm, this.rWrist, this.rHand, this.rFingers,
      this.lShoulder, this.lUpperArm, this.lElbow, this.lLowerArm, this.lWrist, this.lHand, this.lFingers,
      this.rHip, this.rUpperLeg, this.rKnee, this.rLowerLeg, this.rAnkle, this.rFoot,
      this.lHip, this.lUpperLeg, this.lKnee, this.lLowerLeg, this.lAnkle, this.lFoot
    ];

    for (const obj of this.objects) {
      obj.uniforms.lights = lights;
    }

    // Initialize Components
    const initObj = (obj, pos = null, scale = null) => {
      if (pos)
        vec3.set(obj.transform.localPosition, ...pos);
      if (scale)
        vec3.set(obj.transform.localScale, ...scale);
    };

    initObj(this.head, [0, 0.45, 0.025], [0.4, 0.4, 0.4]);
    initObj(this.neck, [0, 0, 0], [0.1, 0.2, 0.1]);
    initObj(this.collarbone, [0, 0.425, 0], [0.1875, 0.125, 0.1875]);

    initObj(this.rightEye, [-0.12, -0.02, 0.38], [0.08, 0.12, 0.02]);
    initObj(this.leftEye, [0.12, -0.02, 0.38], [0.08, 0.12, 0.02]);

    this.mouthWR = 0.10;
    this.mouthDepth = 0.01;
    this.mouthRestV = 0.012;
    this.mouthTilt = 0.4;
    initObj(this.mouth, [0, -0.2, 0.35], [this.mouthWR, this.mouthDepth, this.mouthRestV]);
    quat.rotateX(this.mouth.transform.localRotation, this.mouth.transform.localRotation, Math.PI / 2 + this.mouthTilt);
    
    initObj(this.rBrow, [-0.12, 0.1, 0.38], [0.10, 0.025, 0.02]);
    initObj(this.lBrow, [0.12, 0.1, 0.38], [0.10, 0.025, 0.02]);

    initObj(this.rEar, [-0.39, -0.05, -0.02], [0.07, 0.1, 0.06]);
    initObj(this.lEar, [0.39, -0.05, -0.02], [0.07, 0.1, 0.06]);
    quat.rotateZ(this.rEar.transform.localRotation, this.rEar.transform.localRotation, 0.2);
    quat.rotateZ(this.lEar.transform.localRotation, this.lEar.transform.localRotation, -0.2);

    initObj(this.body, [0, 0.45, 0], [1, 0.85, 1]);
    initObj(this.pelvis, [0, 0.425, 0], [0.2, 0.075, 0.15]);

    initObj(this.rShoulder, [-0.2, 0.38, 0], [0.05, 0.05, 0.05]);
    initObj(this.rUpperArm, [0, -0.175, 0], [0.05, 0.175, 0.05]);
    initObj(this.rElbow, [0, -0.009, 0], [0.05, 0.05, 0.05]);
    initObj(this.rLowerArm, [0, -0.185, 0], [0.05, 0.175, 0.05]);
    initObj(this.rWrist, [-0.005, -0.005, 0], [0.025, 0.03, 0.025]);
    initObj(this.rHand, [0, -0.07, 0], [0.07, 0.07, 0.07]);
    initObj(this.rFingers, [0, -0.02, 0], [0.049, 0.04, 0.07]);

    initObj(this.lShoulder, [0.2, 0.38, 0], [0.05, 0.05, 0.05]);
    initObj(this.lUpperArm, [0, -0.175, 0], [0.05, 0.175, 0.05]);
    initObj(this.lElbow, [0, -0.009, 0], [0.05, 0.05, 0.05]);
    initObj(this.lLowerArm, [0, -0.185, 0], [0.05, 0.175, 0.05]);
    initObj(this.lWrist, [0.005, -0.005, 0], [0.025, 0.03, 0.025]);
    initObj(this.lHand, [0, -0.07, 0], [0.07, 0.07, 0.07]);
    initObj(this.lFingers, [0, -0.02, 0], [0.049, 0.04, 0.07]);

    initObj(this.rHip, [-0.1, 0.44, 0], [0.075, 0.075, 0.075]);
    initObj(this.rUpperLeg, [0, -0.16, 0], [0.075, 0.15, 0.075]);
    initObj(this.rKnee, [0, -0.02, 0], [0.075, 0.075, 0.075]);
    initObj(this.rLowerLeg, [0, -0.16, 0], [0.075, 0.15, 0.075]);
    initObj(this.rAnkle, [0, -0.005, 0], [0.075, 0.075, 0.075]);
    initObj(this.rFoot, [0, -0.05, 0.05], [0.175, 0.1, 0.25]);
    
    initObj(this.lHip, [0.1, 0.44, 0], [0.075, 0.075, 0.075]);
    initObj(this.lUpperLeg, [0, -0.16, 0], [0.075, 0.15, 0.075]);
    initObj(this.lKnee, [0, -0.02, 0], [0.075, 0.075, 0.075]);
    initObj(this.lLowerLeg, [0, -0.16, 0], [0.075, 0.15, 0.075]);
    initObj(this.lAnkle, [0, -0.005, 0], [0.075, 0.075, 0.075]);
    initObj(this.lFoot, [0, -0.05, 0.05], [0.175, 0.1, 0.25]);

    // Hierarchy
    this.body.transform.setParent(this.root);

    this.head.transform.setParent(this.neck.transform);
    this.neck.transform.setParent(this.collarbone.transform);
    this.collarbone.transform.setParent(this.body.transform);
    
    this.rightEye.transform.setParent(this.head.transform);
    this.leftEye.transform.setParent(this.head.transform);
    this.mouth.transform.setParent(this.head.transform);
    this.rBrow.transform.setParent(this.head.transform);
    this.lBrow.transform.setParent(this.head.transform);
    this.rEar.transform.setParent(this.head.transform);
    this.lEar.transform.setParent(this.head.transform);

    this.pelvis.transform.setParent(this.root);

    this.rShoulder.transform.setParent(this.body.transform);
    this.rUpperArm.transform.setParent(this.rShoulder.transform);
    this.rElbow.transform.setParent(this.rUpperArm.transform);
    this.rLowerArm.transform.setParent(this.rElbow.transform);
    this.rWrist.transform.setParent(this.rLowerArm.transform);
    this.rHand.transform.setParent(this.rWrist.transform);
    this.rFingers.transform.setParent(this.rHand.transform);

    this.lShoulder.transform.setParent(this.body.transform);
    this.lUpperArm.transform.setParent(this.lShoulder.transform);
    this.lElbow.transform.setParent(this.lUpperArm.transform);
    this.lLowerArm.transform.setParent(this.lElbow.transform);
    this.lWrist.transform.setParent(this.lLowerArm.transform);
    this.lHand.transform.setParent(this.lWrist.transform);
    this.lFingers.transform.setParent(this.lHand.transform);

    this.rHip.transform.setParent(this.root);
    this.rUpperLeg.transform.setParent(this.rHip.transform);
    this.rKnee.transform.setParent(this.rUpperLeg.transform);
    this.rLowerLeg.transform.setParent(this.rKnee.transform);
    this.rAnkle.transform.setParent(this.rLowerLeg.transform);
    this.rFoot.transform.setParent(this.rAnkle.transform);

    this.lHip.transform.setParent(this.root);
    this.lUpperLeg.transform.setParent(this.lHip.transform);
    this.lKnee.transform.setParent(this.lUpperLeg.transform);
    this.lLowerLeg.transform.setParent(this.lKnee.transform);
    this.lAnkle.transform.setParent(this.lLowerLeg.transform);
    this.lFoot.transform.setParent(this.lAnkle.transform);

    // Coloring
    this.skinColor = vec3.fromValues(1.0, 0.8, 0.6);
    this.shirtColor = vec3.fromValues(0.2, 0.2, 0.8);
    this.pantsColor = vec3.fromValues(0.1, 0.1, 0.1);
    this.eyeColor = vec3.fromValues(0.10, 0.10, 0.10);
    this.browColor = vec3.fromValues(0.12, 0.08, 0.05);
    this.mouthColor = vec3.fromValues(0.05, 0.05, 0.05);
    this.shoeColor = vec3.fromValues(0.1, 0.1, 0.1);
    this.eyes = [this.rightEye, this.leftEye];
    this.brows = [this.rBrow, this.lBrow];
    
    this.skin = [
        this.head, this.neck, this.rEar, this.lEar,
        this.rUpperArm, this.rElbow, this.rLowerArm, this.rWrist, this.rHand, this.rFingers,
        this.lUpperArm, this.lElbow, this.lLowerArm, this.lWrist, this.lHand, this.lFingers
    ];
    this.shirt = [
        this.body, this.collarbone, this.rShoulder, this.lShoulder
    ];
    this.pants = [
        this.pelvis, this.rHip, this.lHip,
        this.rUpperLeg, this.rKnee, this.rLowerLeg, this.rAnkle,
        this.lUpperLeg, this.lKnee, this.lLowerLeg, this.lAnkle
    ];
    this.shoes = [this.rFoot, this.lFoot];

    this.applyColor();

    // Animation
    this.jointLimits = new Map([
      [this.neck, { x: [-0.4, 0.4], y: [-0.6, 0.6], z: [-0.2, 0.2] }],
      [this.rShoulder, { x: [-1.4, 1.2], y: [-1.2, 1.2], z: [-1.8, 0.6] }],
      [this.lShoulder, { x: [-1.4, 1.2], y: [-1.2, 1.2], z: [-0.6, 1.8] }],
      [this.rElbow, { x: [-2.6, 0.0], y: [-1.6, 1.6], z: [-0.01, 0.01] }],
      [this.lElbow, { x: [-2.6, 0.0], y: [-1.6, 1.6], z: [-0.01, 0.01] }],
      [this.rWrist, { x: [-1.0, 1.0], y: [-1.0, 1.0], z: [-1.5, 1.8] }],
      [this.lWrist, { x: [-1.0, 1.0], y: [-1.0, 1.0], z: [-1.8, 1.5] }],
      [this.rHip, { x: [-1.0, 1.0], y: [-0.4, 0.4], z: [-0.5, 0.5] }],
      [this.lHip, { x: [-1.0, 1.0], y: [-0.4, 0.4], z: [-0.5, 0.5] }],
      [this.rKnee, { x: [0.0, 2.0] }],
      [this.lKnee, { x: [0.0, 2.0] }],
      [this.rAnkle, { x: [-0.5, 0.5], z: [-0.3, 0.3] }],
      [this.lAnkle, { x: [-0.5, 0.5], z: [-0.3, 0.3] }],
      [this.body, { x: [-0.3, 0.3], y: [-0.6, 0.6], z: [-0.2, 0.2] }],
    ]);

    this.jointAngles = new Map();
    for (const joint of this.jointLimits.keys()) {
      this.jointAngles.set(joint, { x: 0, y: 0, z: 0 });
    }

    this.role = null;

    // Customization ---
    this.hairBase = new cs380.RenderObject(meshes.hairBase, shader);
    this.hairBangLeft = new cs380.RenderObject(meshes.quarterSphere, shader);
    this.hairBangRight = new cs380.RenderObject(meshes.quarterSphere, shader);
    this.hairBangCenter = new cs380.RenderObject(meshes.cube, shader);
    this.hairStrand = new cs380.RenderObject(meshes.cylinder, shader);

    this.hairColor = vec3.fromValues(0.08, 0.04, 0.02);
    const hairParts = [this.hairBase, this.hairBangLeft, this.hairBangRight, this.hairBangCenter, this.hairStrand];
    for (const h of hairParts) {
      h.uniforms.lights = lights;
      h.transform.setParent(this.head.transform);
      h.uniforms.mainColor = this.hairColor;
      vec3.set(h.transform.localScale, 0, 0, 0);
    }

    this.hair = hairParts;
    this.objects.push(...hairParts);

    this.bangTilt = -0.35;
    this.bangRoll = 0.5;
    const aimBang = (b, roll) => {
      quat.identity(b.transform.localRotation);
      quat.rotateY(b.transform.localRotation, b.transform.localRotation, Math.PI);
      quat.rotateX(b.transform.localRotation, b.transform.localRotation, this.bangTilt);
      quat.rotateZ(b.transform.localRotation, b.transform.localRotation, roll);
    };
    aimBang(this.hairBangLeft, this.bangRoll);
    aimBang(this.hairBangRight, -this.bangRoll);
    quat.rotateX(this.hairBangCenter.transform.localRotation, this.hairBangCenter.transform.localRotation, this.bangTilt);

    const setBaseHair = (pos, scale) => {
      vec3.set(this.hairBase.transform.localPosition, ...pos);
      vec3.set(this.hairBase.transform.localScale, ...scale);
    };

    // Hairstyles
    this.hairstyles = [
      () => {
        setBaseHair([0, 0.04, 0], [0.47, 0.45, 0.47]);

        const l = this.hairBangLeft.transform;
        vec3.set(l.localScale, 0.48, 0.48, 0.48);
        quat.identity(l.localRotation);
        quat.rotateY(l.localRotation, l.localRotation, 0.8);

        const r = this.hairBangRight.transform;
        vec3.set(r.localScale, 0.48, 0.48, 0.48);
        quat.identity(r.localRotation);
        quat.rotateY(r.localRotation, r.localRotation, -Math.PI / 2);
      },
      () => {
        setBaseHair([0, 0.04, 0], [0.50, 0.47, 0.50]);

        vec3.set(this.hairStrand.transform.localPosition, -0.04, 0.02, 0.42);
        vec3.set(this.hairStrand.transform.localScale, 0.02, 0.20, 0.02);
      },
      () => {
        setBaseHair([0, 0.04, 0], [0.47, 0.45, 0.47]);

        const l = this.hairBangLeft.transform;
        vec3.set(l.localScale, 0.48, 0.48, 0.48);
        quat.identity(l.localRotation);
        quat.rotateY(l.localRotation, l.localRotation, -1);
      },
      () => {
        setBaseHair([0, 0.04, 0], [0.47, 0.46, 0.47]);

        const l = this.hairBangLeft.transform;
        vec3.set(l.localScale, 0.48, 0.48, 0.48);
        quat.identity(l.localRotation);
        quat.rotateY(l.localRotation, l.localRotation, 1.2);
        
        const r = this.hairBangRight.transform;
        vec3.set(r.localScale, 0.48, 0.48, 0.48);
        quat.rotateX(r.localRotation, r.localRotation, 0.8);
        quat.rotateY(r.localRotation, r.localRotation, 0.3)
        quat.rotateZ(r.localRotation, r.localRotation, 0.5);

        vec3.set(this.hairStrand.transform.localPosition, 0.04, 0, 0.42);
        vec3.set(this.hairStrand.transform.localScale, 0.02, 0.20, 0.02);
      }
    ];

    this.currentHairstyle = -1;

    // Apply Hairstyle
    this.setHairstyle = (index) => {
      const hairAccentParts = [this.hairBangLeft, this.hairBangRight, this.hairBangCenter, this.hairStrand];
      for (const h of hairAccentParts) vec3.set(h.transform.localScale, 0, 0, 0);
      vec3.set(this.hairBase.transform.localScale, 0, 0, 0);
      if (index == null || index < 0 || index >= this.hairstyles.length) {
        this.currentHairstyle = -1;
        return;
      }
      this.hairstyles[index]();
      this.currentHairstyle = index;
    };

    this.setHairColor = (rgbArray) => { vec3.copy(this.hairColor, rgbArray); this.applyColor(); };

    this.setShirtColor = (rgbArray) => { vec3.copy(this.shirtColor, rgbArray); this.applyColor(); };
    this.setPantsColor = (rgbArray) => { vec3.copy(this.pantsColor, rgbArray); this.applyColor(); };
  }
  
  applyColor() {
    for (const obj of this.skin)
        obj.uniforms.mainColor = this.skinColor;
    for (const obj of this.shirt)
        obj.uniforms.mainColor = this.shirtColor;
    for (const obj of this.pants)
        obj.uniforms.mainColor = this.pantsColor;
    for (const obj of this.eyes)
        obj.uniforms.mainColor = this.eyeColor;
    for (const obj of this.brows)
        obj.uniforms.mainColor = this.browColor;
    this.mouth.uniforms.mainColor = this.mouthColor;
    if (this.shoes) {
      for (const obj of this.shoes)
        obj.uniforms.mainColor = this.shoeColor;
    }
    if (this.hair) {
      for (const obj of this.hair)
        obj.uniforms.mainColor = this.hairColor;
    }
  }

  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  rotateJoint(joint, axis, delta) {
    const limits = this.jointLimits.get(joint);
    if (!limits) return;

    const angles = this.jointAngles.get(joint);
    if (!angles) return;

    const [min, max] = limits[axis] || [-Infinity, Infinity];
    angles[axis] = this.clamp(angles[axis] + delta, min, max);

    quat.identity(joint.transform.localRotation);
    quat.rotateX(joint.transform.localRotation, joint.transform.localRotation, angles.x);
    quat.rotateY(joint.transform.localRotation, joint.transform.localRotation, angles.y);
    quat.rotateZ(joint.transform.localRotation, joint.transform.localRotation, angles.z);
  }

  setJointAngle(joint, x = 0, y = 0, z = 0) {
    const limits = this.jointLimits.get(joint);
    const angles = this.jointAngles.get(joint);
    if (!limits || !angles) return;

    const safeClamp = (v, range) =>
      (!range || range[0] >= range[1]) ? v : this.clamp(v, range[0], range[1]);

    angles.x = safeClamp(x, limits.x);
    angles.y = safeClamp(y, limits.y);
    angles.z = safeClamp(z, limits.z);

    quat.identity(joint.transform.localRotation);
    quat.rotateX(joint.transform.localRotation, joint.transform.localRotation, angles.x);
    quat.rotateY(joint.transform.localRotation, joint.transform.localRotation, angles.y);
    quat.rotateZ(joint.transform.localRotation, joint.transform.localRotation, angles.z);
  }

  setPos(x, y, z) {
    vec3.set(this.root.localPosition, x, y, z);
  }

  setScale(x, y, z) {
    vec3.set(this.root.localScale, x, y, z);
  }

  setSinging(t) {
    const vR = this.mouthRestV + t * (this.mouthWR - this.mouthRestV);
    vec3.set(this.mouth.transform.localScale, this.mouthWR, this.mouthDepth, vR);
  }

  resetPose() {
    for (const [joint, angles] of this.jointAngles) {
      angles.x = angles.y = angles.z = 0;
      quat.identity(joint.transform.localRotation);
    }
  }

  // Animation
  saveBasePose() {
    for (const angles of this.jointAngles.values()) {
      angles.base = { x: angles.x, y: angles.y, z: angles.z };
    }
  }

  applyBasePose() {
    for (const [joint, angles] of this.jointAngles) {
      const b = angles.base;
      if (b) this.setJointAngle(joint, b.x, b.y, b.z);
    }
  }

  addJointAngle(joint, x = 0, y = 0, z = 0) {
    const a = this.jointAngles.get(joint);
    if (a) this.setJointAngle(joint, a.x + x, a.y + y, a.z + z);
  }


  // Character Poses
  setGuitaristPose() {
    this.role = "guitarist";

    this.setJointAngle(this.lShoulder, -0.1, 0, 0.6);
    this.setJointAngle(this.lElbow, -1.5, 1.4, 0);
    this.setJointAngle(this.lWrist, 0.2, 0.35, 0.2);

    this.setJointAngle(this.rShoulder, 0.5, 0.83, -1.2);
    this.setJointAngle(this.rElbow, -0.8, 0.5, 0);
    this.setJointAngle(this.rWrist, 0, -0.6, 0.9);

    this.saveBasePose();
  }

  setBassistPose() {
    this.role = "bassist";

    this.setJointAngle(this.lShoulder, -0.1, 0, 0.6);
    this.setJointAngle(this.lElbow, -1.5, 1.4, 0);
    this.setJointAngle(this.lWrist, 0.2, 0.35, 0.2);

    this.setJointAngle(this.rShoulder, 0.5, 0.83, -1.2);
    this.setJointAngle(this.rElbow, -0.8, 0.5, 0);
    this.setJointAngle(this.rWrist, 0, -0.6, 0.9);

    this.saveBasePose();
  }

  setKeyboardistPose() {
    this.role = "keyboardist";

    this.setJointAngle(this.lShoulder, -0.3, -0.2, 0.5);
    this.setJointAngle(this.lElbow, -1, 0, 0.15);
    this.setJointAngle(this.lWrist, 0, -1.2, 0);

    this.setJointAngle(this.rShoulder, -0.3, 0.2, -0.5);
    this.setJointAngle(this.rElbow, -1, 0, -0.15);
    this.setJointAngle(this.rWrist, 0, 1.2, 0);

    this.saveBasePose();
  }

  setDrummerPose() {
    this.role = "drummer";

    this.setJointAngle(this.rHip, -1.2, 0, 0);
    this.setJointAngle(this.lHip, -1.2, 0, 0);
    this.setJointAngle(this.rKnee, 1.4, 0, 0);
    this.setJointAngle(this.lKnee, 1.4, 0, 0);

    this.setJointAngle(this.rShoulder, -1, 0, -0.5);
    this.setJointAngle(this.lShoulder, -1, 0, 0.5);
    this.setJointAngle(this.rElbow, -0.5, 0, 0);
    this.setJointAngle(this.lElbow, -0.5, 0, 0);
    this.setJointAngle(this.lWrist, 0.2, 0, 0);

    this.saveBasePose();
  }

  // Animate based on conductor
  animate(conductor, index = -1) {
    this.applyBasePose();

    const singing =
      conductor && conductor.running && index >= 0 && conductor.isSinging(index);

    let mouthOpen = 0;
    if (singing) {
      const t = conductor.time;
      const flap = 0.5 + 0.5 * Math.sin(t * 11.0);
      const phrase = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.7));
      mouthOpen = flap * phrase;
    }
    this.setSinging(mouthOpen);

    if (!conductor || !conductor.running) return;

    // Instrument start timing
    const play = index >= 0 ? conductor.instrumentSettle(index) : 1;
    if (play <= 0) return;

    const amp = (0.5 + 0.5 * conductor.intensity) * play;
    this.addJointAngle(this.neck, 0.12 * conductor.beatPulse * amp, 0, 0);

    // Settle into singing
    const settle = index >= 0 ? conductor.singSettle(index) : 0;
    const sway = Math.sin(conductor.barPhase * Math.PI * 2);
    this.addJointAngle(this.body, 0, 0, 0.06 * sway * amp * (1 - settle));

    const motion = this._roleMotion[this.role];
    if (motion) motion.call(this, conductor, play);
  }
}

// Animate by Role
BandCharacter.prototype._roleMotion = {
  guitarist(conductor, play = 1) {
    const p = conductor.beatPulse * (0.6 + 0.4 * conductor.intensity) * play;
    this.addJointAngle(this.rShoulder, 0, 0.2 * p, 0.1 * p);
    this.addJointAngle(this.rElbow, 0.6 * p, 0, 0.5 * p);
    this.addJointAngle(this.rWrist, 0, 0.6 * (p - 0.5), -0.3 * p);
  },

  bassist(conductor, play = 1) {
    const p = conductor.beatPulse * (0.6 + 0.4 * conductor.intensity) * play;
    this.addJointAngle(this.rShoulder, 0, 0.2 * p, 0.1 * p);
    this.addJointAngle(this.rElbow, 0.6 * p, 0, 0.5 * p);
    this.addJointAngle(this.rWrist, 0, 0.6 * (p - 0.5), -0.3 * p);
  },

  keyboardist(conductor, play = 1) {
    const p = conductor.beatPulse * (0.6 + 0.4 * conductor.intensity) * play;

    const press = -0.25 * p;
    this.addJointAngle(this.rElbow, press, 0, 0);
    this.addJointAngle(this.lElbow, press, 0, 0);
  },

  drummer(conductor, play = 1) {
    const rightHitRate = 2;

    const amp = (0.7 + 0.3 * conductor.intensity) * play;
    const rightW = 0.5 + 0.5 * Math.cos(conductor.beatFloat * Math.PI * 2 * rightHitRate);

    const strikeWindow = 0.3;
    const leftStrike = conductor.beatPhase < strikeWindow
      ? Math.sin((conductor.beatPhase / strikeWindow) * Math.PI) : 0;

    const shoulderSwing = 0.8;
    const elbowSwing    = 1.0;
    const leftStrikeDepth = 0.3;
    this.addJointAngle(this.rShoulder, -shoulderSwing * (rightW - 0.5) * amp, 0, 0);
    this.addJointAngle(this.rElbow, -elbowSwing * (rightW - 0.5) * amp, 0, 0);

    this.addJointAngle(this.lShoulder, -shoulderSwing * leftStrikeDepth * leftStrike * amp, 0, 0);
    this.addJointAngle(this.lElbow, -elbowSwing * leftStrikeDepth * leftStrike * amp, 0, 0);
  },
};
