import * as THREE from 'three';
import { Vector3 } from 'three';
import { ElementRef, Injectable, NgZone, OnDestroy, inject } from '@angular/core';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LoadableObject, LoadedObject, NotLoadedObject } from 'threeobject';

@Injectable()
export class SccEngine3dService implements OnDestroy {
  private readonly zero: Vector3 = new Vector3(0, 0, 0);

  private renderer: THREE.WebGLRenderer;
  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private controls: OrbitControls;
  private canvas: HTMLCanvasElement;
  private resizeObserver: ResizeObserver | null = null;
  private frameId: number | null = null;
  private renderScheduled = false;

  private readonly onResize = () => this.resize();
  private readonly onDomContentLoaded = () => this.requestRender();
  private readonly onControlsChange = () => this.requestRender();

  private meshes: THREE.Object3D[] = [];
  private groups: { object: LoadableObject; material: THREE.Material }[] = [];
  private materials: THREE.Material[] = [];
  private destroyed = false;

  private materialFelt: THREE.Material;
  private materialWhite: THREE.Material;
  private materialAnthracite: THREE.Material;
  private materialSilver: THREE.Material;
  private materialGold: THREE.Material;
  private materialCardboard: THREE.Material;
  private materialWood: THREE.Material;
  private materialXray: THREE.Material;
  private materialGreen: THREE.Material;

  private groupStaticWood: LoadableObject = new NotLoadedObject();
  private groupStaticSilver: LoadableObject = new NotLoadedObject();
  private groupStaticFelt: LoadableObject = new NotLoadedObject();
  private groupStaticAnthracite: LoadableObject = new NotLoadedObject();

  groupCarriageWood: LoadableObject = new NotLoadedObject();
  groupCarriageSilver: LoadableObject = new NotLoadedObject();
  groupCarriageAnthracite: LoadableObject = new NotLoadedObject();
  groupCarriageGray: LoadableObject = new NotLoadedObject();
  groupCarriageGreen: LoadableObject = new NotLoadedObject();
  groupCarriageTransparent: LoadableObject = new NotLoadedObject();

  groupServoArmWood: LoadableObject = new NotLoadedObject();
  groupServoArmSilver: LoadableObject = new NotLoadedObject();
  groupServoArmWhite: LoadableObject = new NotLoadedObject();

  groupServoArmExtensionWood: LoadableObject = new NotLoadedObject();

  groupRotatorWood: LoadableObject = new NotLoadedObject();
  groupRotatorSilver: LoadableObject = new NotLoadedObject();
  groupRotatorWhite: LoadableObject = new NotLoadedObject();
  groupRotatorCardboard: LoadableObject = new NotLoadedObject();
  groupRotatorSmartcards: LoadableObject = new NotLoadedObject();

  private ngZone = inject(NgZone);

  public constructor() {
    console.info(SccEngine3dService.name, "c'tor");
  }

  ngOnDestroy() {
    console.info(SccEngine3dService.name, 'ngOnDestroy');
    this.destroyed = true;
    if (this.frameId != null) {
      cancelAnimationFrame(this.frameId);
    }
    this.frameId = null;
    this.renderScheduled = false;
    window.removeEventListener('DOMContentLoaded', this.onDomContentLoaded);
    window.removeEventListener('resize', this.onResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.controls?.removeEventListener('change', this.onControlsChange);
    this.controls?.dispose();
    this.meshes.forEach((m) => {
      m.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
        }
      });
      this.scene?.remove(m);
    });
    this.meshes = [];
    this.groups = [];
    this.materials.forEach((m) => m.dispose());
    this.materials = [];
    this.renderer?.dispose();
  }

  createScene(canvas: ElementRef<HTMLCanvasElement>, width: number, height: number) {
    console.info(SccEngine3dService.name, 'createScene');
    this.destroyed = false;

    this.canvas = canvas.nativeElement;
    const containerWidth = this.canvas.parentElement?.clientWidth;
    const w = containerWidth && containerWidth > 0 ? containerWidth : width;
    const h = height;
    console.debug(w, h);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true, // transparent background
      antialias: true, // smooth edges
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);

    // create the scene
    this.scene = new THREE.Scene();

    // var axesHelper = new THREE.AxesHelper(50);
    // this.scene.add( axesHelper );

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 1500);
    this.camera.position.set(-400, 250, 300);
    this.scene.add(this.camera);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.minDistance = 50;
    this.controls.maxDistance = 1000;
    this.controls.target = new Vector3(22.5, 57.5, -70);
    this.controls.update();
    this.controls.addEventListener('change', this.onControlsChange);

    // const light = new THREE.PointLight(0xffffff, 10, 0, 0)
    // light.position.set(300, -700, 0)
    // this.scene.add(light)

    const light2 = new THREE.PointLight(0xffffff, 10, 0, 0);
    light2.position.set(0, 500, 300);
    this.scene.add(light2);

    const hemiLight = new THREE.HemisphereLight();
    this.scene.add(hemiLight);

    this.materialFelt = new THREE.MeshStandardMaterial({
      color: 0xededed,
      roughness: 0.5,
      metalness: 0,
    });
    this.materialWhite = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0,
    });
    this.materialAnthracite = new THREE.MeshStandardMaterial({
      color: 0x383e42,
      roughness: 0.5,
      metalness: 0,
    });
    this.materialSilver = new THREE.MeshStandardMaterial({
      color: 0xaaa9ad,
      roughness: 0.5,
      metalness: 1.0,
    });
    this.materialGold = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      roughness: 0.5,
      metalness: 1.0,
    });
    this.materialCardboard = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      roughness: 0.5,
      metalness: 1.0,
    });
    this.materialGreen = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      roughness: 0.5,
      metalness: 1.0,
    });
    // const map = new THREE.TextureLoader().load('assets/wood.png')
    // const wood = new THREE.SpriteMaterial({ map: map, color: 0xffffff })

    // const sprite = new THREE.Sprite(wood)
    // sprite.scale.set(300, 200, 1)
    // this.scene.add(sprite)

    // this.materialWood = wood
    // const woodTexture = useTexture('/path/to/wood.jpg');
    // const woodMaterial = new MeshStandardMaterial({
    //   map: woodTexture,
    //   metalness: 0.0,
    // });

    this.materialWood = new THREE.MeshStandardMaterial({
      color: 0xba8c63,
      roughness: 1.4,
      metalness: 0,
    });
    this.materialXray = new THREE.MeshPhysicalMaterial({
      color: 0xaaaaaa,
      metalness: 0,
      roughness: 0,
      alphaTest: 0.5,
      depthWrite: false,
      transmission: 0.6,
      opacity: 0.5,
      transparent: true,
    });
    this.materials = [
      this.materialFelt,
      this.materialWhite,
      this.materialAnthracite,
      this.materialSilver,
      this.materialGold,
      this.materialCardboard,
      this.materialGreen,
      this.materialWood,
      this.materialXray,
    ];
    this.groups = [];

    const servoArmOrigin = new Vector3(-69.8, -70, 0);
    const rotatorOrigin = new Vector3(-22.5, -70, 0);

    const groupConfigs: {
      origin: Vector3;
      position?: Vector3;
      material: THREE.Material;
      asset: string;
      visible: boolean;
      assign: (obj: LoadableObject) => void;
    }[] = [
      {
        origin: this.zero,
        material: this.materialWood,
        asset: 'assets/SCC-VirmsGroupStaticWood.obj',
        visible: true,
        assign: (obj) => (this.groupStaticWood = obj),
      },
      {
        origin: this.zero,
        material: this.materialSilver,
        asset: 'assets/SCC-VirmsGroupStaticSilver.obj',
        visible: true,
        assign: (obj) => (this.groupStaticSilver = obj),
      },
      {
        origin: this.zero,
        material: this.materialFelt,
        asset: 'assets/SCC-VirmsGroupStaticFelt.obj',
        visible: true,
        assign: (obj) => (this.groupStaticFelt = obj),
      },
      {
        origin: this.zero,
        material: this.materialAnthracite,
        asset: 'assets/SCC-VirmsGroupStaticAnthracite.obj',
        visible: true,
        assign: (obj) => (this.groupStaticAnthracite = obj),
      },
      {
        origin: this.zero,
        material: this.materialWood,
        asset: 'assets/SCC-VirmsGroupCarriageWood.obj',
        visible: true,
        assign: (obj) => (this.groupCarriageWood = obj),
      },
      {
        origin: this.zero,
        material: this.materialSilver,
        asset: 'assets/SCC-VirmsGroupCarriageSilver.obj',
        visible: true,
        assign: (obj) => (this.groupCarriageSilver = obj),
      },
      {
        origin: this.zero,
        material: this.materialAnthracite,
        asset: 'assets/SCC-VirmsGroupCarriageAnthracite.obj',
        visible: true,
        assign: (obj) => (this.groupCarriageAnthracite = obj),
      },
      {
        origin: this.zero,
        material: this.materialCardboard,
        asset: 'assets/SCC-VirmsGroupCarriageGray.obj',
        visible: false,
        assign: (obj) => (this.groupCarriageGray = obj),
      },
      {
        origin: this.zero,
        material: this.materialGreen,
        asset: 'assets/SCC-VirmsGroupCarriageGreen.obj',
        visible: false,
        assign: (obj) => (this.groupCarriageGreen = obj),
      },
      {
        origin: this.zero,
        material: this.materialXray,
        asset: 'assets/SCC-VirmsGroupCarriageTransparent.obj',
        visible: false,
        assign: (obj) => (this.groupCarriageTransparent = obj),
      },
      {
        origin: servoArmOrigin,
        material: this.materialWood,
        asset: 'assets/SCC-VirmsGroupServoArmWood.obj',
        visible: true,
        assign: (obj) => (this.groupServoArmWood = obj),
      },
      {
        origin: servoArmOrigin,
        material: this.materialSilver,
        asset: 'assets/SCC-VirmsGroupServoArmSilver.obj',
        visible: true,
        assign: (obj) => (this.groupServoArmSilver = obj),
      },
      {
        origin: servoArmOrigin,
        material: this.materialWhite,
        asset: 'assets/SCC-VirmsGroupServoArmWhite.obj',
        visible: true,
        assign: (obj) => (this.groupServoArmWhite = obj),
      },
      {
        origin: this.zero,
        position: new Vector3(265, 17.7, -70),
        material: this.materialWood,
        asset: 'assets/SCC-VirmsGroupServoArmExtensionWood.obj',
        visible: true,
        assign: (obj) => (this.groupServoArmExtensionWood = obj),
      },
      {
        origin: rotatorOrigin,
        material: this.materialWood,
        asset: 'assets/SCC-VirmsGroupRotatorWood.obj',
        visible: true,
        assign: (obj) => (this.groupRotatorWood = obj),
      },
      {
        origin: rotatorOrigin,
        material: this.materialSilver,
        asset: 'assets/SCC-VirmsGroupRotatorSilver.obj',
        visible: true,
        assign: (obj) => (this.groupRotatorSilver = obj),
      },
      {
        origin: rotatorOrigin,
        material: this.materialWhite,
        asset: 'assets/SCC-VirmsGroupRotatorWhite.obj',
        visible: true,
        assign: (obj) => (this.groupRotatorWhite = obj),
      },
      {
        origin: rotatorOrigin,
        material: this.materialCardboard,
        asset: 'assets/SCC-VirmsGroupRotatorCardboard.obj',
        visible: true,
        assign: (obj) => (this.groupRotatorCardboard = obj),
      },
      {
        origin: rotatorOrigin,
        material: this.materialGold,
        asset: 'assets/SCC-VirmsGroupRotatorSmartcards.obj',
        visible: false,
        assign: (obj) => (this.groupRotatorSmartcards = obj),
      },
    ];

    for (const cfg of groupConfigs) {
      this.loadGroup(
        cfg.origin,
        cfg.position ?? this.zero,
        cfg.material,
        cfg.asset,
        cfg.visible,
        cfg.assign,
      );
    }
  }

  private async loadGroup(
    origin: Vector3,
    position: Vector3,
    material: THREE.Material,
    asset: string,
    visible: boolean,
    assign: (obj: LoadableObject) => void,
  ): Promise<void> {
    const model = LoadedObject.createFromSketchup(origin, position, material);
    try {
      const object3d = await (visible ? model.load(asset) : model.loadInvisible(asset));
      if (this.destroyed) {
        model.dispose();
        return;
      }
      this.meshes.push(object3d);
      this.scene.add(object3d);
      assign(model);
      this.groups.push({ object: model, material });
      this.requestRender();
    } catch {
      console.warn(SccEngine3dService.name, 'loadGroup', asset, 'not shown.');
      assign(new NotLoadedObject());
    }
  }

  animate() {
    console.debug(SccEngine3dService.name, 'animate');

    // Run outside angular zones, because it could trigger heavy changeDetection cycles.
    this.ngZone.runOutsideAngular(() => {
      if (document.readyState !== 'loading') {
        this.requestRender();
      } else {
        window.addEventListener('DOMContentLoaded', this.onDomContentLoaded);
      }
      if (typeof ResizeObserver !== 'undefined' && this.canvas?.parentElement) {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.canvas.parentElement);
      }
      window.addEventListener('resize', this.onResize);
    });
  }

  requestRender() {
    if (this.renderScheduled || !this.renderer || !this.scene || !this.camera) {
      return;
    }
    this.renderScheduled = true;
    this.ngZone.runOutsideAngular(() => {
      this.frameId = requestAnimationFrame(() => {
        this.renderScheduled = false;
        this.frameId = null;
        this.renderer.render(this.scene, this.camera);
      });
    });
  }

  private resize() {
    const fallback = SccEngine3dService.calcContentSize();
    const containerWidth = this.canvas?.parentElement?.clientWidth;
    const w = containerWidth && containerWidth > 0 ? containerWidth : fallback.width;
    const h = fallback.height;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h);
    this.requestRender();
  }

  static calcContentSize(): { width: number; height: number } {
    const sideNavWidth = window.innerWidth > 620 ? window.innerWidth * 0.2 + 14 : 18;
    const contentWidth = window.innerWidth - sideNavWidth;

    const footerHeight =
      window.innerWidth > 620 ? window.innerHeight * 0.1 : window.innerHeight * 0.3;
    const contentHeight = window.innerHeight - footerHeight;

    return { width: contentWidth, height: contentHeight };
  }

  setTransparent(transparent: boolean) {
    console.info(SccEngine3dService.name, 'setTransparent', transparent);
    for (const { object, material } of this.groups) {
      object.setMaterial(transparent ? this.materialXray : material);
    }
    this.requestRender();
  }
}
