import { describe, expect, it } from 'vitest';
import { BoxGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { ThreeObject } from 'threeobject';

describe('ThreeObject', () => {
  it('should create an instance', () => {
    expect(new ThreeObject()).toBeTruthy();
  });

  it('should resolve mesh in build()', async () => {
    const obj = new ThreeObject();
    obj.fromWorldToLocalOrigin = new Vector3();
    obj.position = new Vector3();
    obj.material = new MeshStandardMaterial();
    obj.geometry = new BoxGeometry();

    const mesh = await obj.build();
    expect(mesh).toBeTruthy();
  });
});
