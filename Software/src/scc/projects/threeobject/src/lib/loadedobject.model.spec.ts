import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { LoadedObject, NotLoadedObject } from 'threeobject';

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

  it('should update material on both LoadedObject and child meshes in setMaterial', () => {
    const initialMat = new MeshStandardMaterial();
    const nextMat = new MeshStandardMaterial();
    const obj = LoadedObject.createFromSketchup(
      new Vector3(),
      new Vector3(),
      initialMat,
    ) as LoadedObject;
    const group = new Group();
    const mesh = new Mesh();
    mesh.material = initialMat;
    group.add(mesh);
    obj.object = group;
    (obj as unknown as { objectAsGroup: Group }).objectAsGroup = group;

    obj.setMaterial(nextMat);

    expect(obj.material).toBe(nextMat);
    expect(mesh.material).toBe(nextMat);
  });

  it('should emit an Error from tryAdd and NotLoadedObject when not loaded', () => {
    const unloaded = new LoadedObject();
    let tryAddError: unknown;
    LoadedObject.tryAdd(unloaded).subscribe({
      error: (err) => {
        tryAddError = err;
      },
    });
    expect(tryAddError).toBeInstanceOf(Error);

    const notLoaded = new NotLoadedObject();
    let loadError: unknown;
    notLoaded.load('missing.obj').subscribe({
      error: (err) => {
        loadError = err;
      },
    });
    expect(loadError).toBeInstanceOf(Error);
  });
});
