import { describe, expect, it } from 'vitest';
import { BoxGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { ThreeObject } from 'threeobject';

describe('ThreeObject', () => {
  it('should create an instance', () => {
    expect(new ThreeObject()).toBeTruthy();
  });

  it('should emit mesh and complete in build()', () => {
    const obj = new ThreeObject();
    obj.fromWorldToLocalOrigin = new Vector3();
    obj.position = new Vector3();
    obj.material = new MeshStandardMaterial();
    obj.geometry = new BoxGeometry();

    let emitted = false;
    let completed = false;
    obj.build().subscribe({
      next: () => {
        emitted = true;
      },
      complete: () => {
        completed = true;
      },
    });

    expect(emitted).toBe(true);
    expect(completed).toBe(true);
  });
});
