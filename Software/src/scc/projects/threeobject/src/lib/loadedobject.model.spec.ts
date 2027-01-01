import { describe, expect, it } from 'vitest';
import { MeshStandardMaterial, Vector3 } from 'three';
import { LoadedObject } from 'threeobject';

describe('Loadedobject', () => {
  it('should create an instance', () => {
    expect(new LoadedObject()).toBeTruthy();
  });

  it('should use the provided directionVector in create', () => {
    const origin = new Vector3(1, 2, 3);
    const directionVector = new Vector3(0, 1, 0);
    const position = new Vector3(4, 5, 6);
    const material = new MeshStandardMaterial();

    const obj = LoadedObject.create(origin, directionVector, position, material);

    expect(obj.origin).toBe(origin);
    expect(obj.directionVector).toBe(directionVector);
    expect(obj.position).toBe(position);
    expect(obj.material).toBe(material);
  });
});
