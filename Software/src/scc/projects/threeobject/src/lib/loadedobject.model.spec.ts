import { describe, expect, it } from 'vitest';
import { LoadedObject } from 'threeobject';

describe('Loadedobject', () => {
  it('should create an instance', () => {
    expect(new LoadedObject()).toBeTruthy();
  });
});
