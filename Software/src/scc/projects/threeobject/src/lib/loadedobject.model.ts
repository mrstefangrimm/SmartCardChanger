import { Observable } from 'rxjs';
import * as THREE from 'three';
import { Group, Material, Object3D, Quaternion, Vector3 } from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

export interface LoadableObject {
  /** to object axis from rotation axis.
   * Used for off-axis rotations.
   */
  origin: Vector3;

  /** to object axis from model origin.
   * Used if the models do not have the same origin.
   */
  position: Vector3;

  /** to worldSpaceDirectionVector [0, 0, 1] from directionVector
   *  @example
   *  ThreeJS <- Sketchup, OpenSCAD
   *    | y        | z
   *     - x        - x
   *   /          /
   *  z         -y
   * directionVector = [0, -1, 0]
   */
  directionVector: Vector3;

  material: Material;

  object: Object3D;

  load(url: string): Observable<Object3D>;
  loadInvisible(url: string): Observable<Object3D>;

  dispose(): void;

  setLng(lng: number): void;
  translate(lng: Vector3): void;

  setRtn(rtn: number): void;
  rotate(rtn: number, axis: Vector3): void;

  setVisible(show: boolean): void;

  setMaterial(mat: Material): void;
}

export class LoadedObject implements LoadableObject {
  private readonly worldSpaceDirectionVector: Vector3 = new THREE.Vector3(0, 0, 1);
  private static readonly sketchUpDirectionVector: Vector3 = new THREE.Vector3(0, -1, 0);

  origin: Vector3;
  position: Vector3;
  directionVector: Vector3;

  material: Material;

  object: Object3D;
  private objectAsGroup: Group;
  private readonly scratchQuaternion = new Quaternion();
  private readonly scratchRotationQuaternion = new Quaternion();

  /** Creates a loadable object form a Sketchup model.
   *
   * @param origin to object axis from rotation axis.
   * @param position to object axis from model origin.
   * @param material in use.
   */
  static createFromSketchup(
    origin: Vector3,
    position: Vector3,
    material: Material,
  ): LoadableObject {
    return this.create(origin, this.sketchUpDirectionVector, position, material);
  }

  /** Creates a loadable object form a SCAD model.
   *
   * @param origin to object axis from rotation axis.
   * @param position to object axis from model origin.
   * @param material in use.
   */
  static createFromScad(origin: Vector3, position: Vector3, material: Material): LoadableObject {
    return this.create(origin, this.sketchUpDirectionVector, position, material);
  }

  /** Creates a loadable object.
   *
   * @param origin to object axis from rotation axis.
   * @param directionVector to worldSpaceDirectionVector [0, 0, 1] from directionVector.
   * @param position to object axis from model origin.
   * @param material to be used.
   */
  static create(
    origin: Vector3,
    directionVector: Vector3,
    position: Vector3,
    material: Material,
  ): LoadableObject {
    const object = new LoadedObject();
    object.origin = origin;
    object.directionVector = directionVector;
    object.position = position;
    object.material = material;

    return object;
  }

  static tryAdd(target: LoadableObject): Observable<Object3D> {
    return new Observable<Object3D>((subscriber) => {
      if (target != null && target.object != null) {
        console.debug(LoadedObject.name, 'tryAdd', 'add already loaded');
        subscriber.next(target.object);
        subscriber.complete();
      } else {
        subscriber.error(new Error('Target object is not loaded.'));
      }
    });
  }

  load(url: string): Observable<Object3D> {
    return this.loadObject(url, true);
  }

  loadInvisible(url: string): Observable<Object3D> {
    return this.loadObject(url, false);
  }

  private loadObject(url: string, show: boolean): Observable<Object3D> {
    return new Observable<Object3D>((subscriber) => {
      const loader = new OBJLoader();
      console.info(LoadedObject.name, 'load', url);
      loader.load(
        url,
        (group) => {
          group.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = this.material;
            }
          });

          this.object = group;
          this.object.visible = show;
          this.objectAsGroup = group;

          this.scratchQuaternion.setFromUnitVectors(
            this.directionVector,
            this.worldSpaceDirectionVector,
          );
          this.object.setRotationFromQuaternion(this.scratchQuaternion);

          this.object.translateX(this.origin.x);
          this.object.translateY(this.origin.y);
          this.object.translateZ(this.origin.z);

          this.object.position.set(this.position.x, this.position.y, this.position.z);

          subscriber.next(this.object);
          subscriber.complete();
        },
        () => {},
        (error) => {
          subscriber.error(error);
        },
      );
    });
  }

  dispose() {
    this.material?.dispose();
    this.objectAsGroup?.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry?.dispose();
      }
    });
  }

  setLng(lng: number) {
    if (this.object) {
      this.object.position.z = this.position.z + lng;
    }
  }

  translate(lng: Vector3) {
    if (this.object) {
      this.object.position.x = this.position.x + lng.x;
      this.object.position.y = this.position.y + lng.y;
      this.object.position.z = this.position.z + lng.z;
    }
  }

  setRtn(rtn: number) {
    this.rotate(rtn, this.directionVector);
  }

  rotate(rtn: number, axis: Vector3) {
    if (!this.object) {
      return;
    }
    this.object.translateX(-this.origin.x);
    this.object.translateY(-this.origin.y);
    this.object.translateZ(-this.origin.z);

    this.scratchQuaternion.setFromUnitVectors(
      this.directionVector,
      this.worldSpaceDirectionVector,
    );

    this.scratchRotationQuaternion.setFromAxisAngle(axis, rtn);
    this.scratchQuaternion.multiply(this.scratchRotationQuaternion);
    this.object.setRotationFromQuaternion(this.scratchQuaternion);

    this.object.translateX(this.origin.x);
    this.object.translateY(this.origin.y);
    this.object.translateZ(this.origin.z);
  }

  setVisible(show: boolean) {
    if (this.object) {
      this.object.visible = show;
    }
  }

  setMaterial(mat: Material) {
    this.material = mat;
    if (this.objectAsGroup) {
      this.objectAsGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = mat;
        }
      });
    }
  }
}

export class NotLoadedObject implements LoadableObject {
  origin: Vector3;
  directionVector: Vector3;
  position: Vector3;
  center: Vector3;
  material: Material;

  object: Object3D = new Object3D();

  load(_url: string): Observable<Object3D> {
    return new Observable<Object3D>((subscriber) => {
      subscriber.error(new Error('Object is not loaded.'));
    });
  }

  loadInvisible(_url: string): Observable<Object3D> {
    return new Observable<Object3D>((subscriber) => {
      subscriber.error(new Error('Object is not loaded.'));
    });
  }

  dispose() {}

  setLng(_lng: number) {}

  translate(_value: Vector3) {}

  setRtn(_rtn: number) {}

  rotate(_rtn: number, _axis: Vector3) {}

  setVisible(_show: boolean) {}

  setMaterial(_mat: Material) {}
}
