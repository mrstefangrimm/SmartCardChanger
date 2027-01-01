import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NotLoadedObject } from 'threeobject';
import { beforeEach, describe, expect, it } from 'vitest';
import { SccEngine3dService } from './sccengine3d.service';

describe('SccEngine3dService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), SccEngine3dService],
    });
  });

  it('initializes all public LoadableObject fields to NotLoadedObject', () => {
    const service = TestBed.inject(SccEngine3dService);
    const fields = [
      service.groupCarriageWood,
      service.groupCarriageSilver,
      service.groupCarriageAnthracite,
      service.groupCarriageGray,
      service.groupCarriageGreen,
      service.groupCarriageTransparent,
      service.groupServoArmWood,
      service.groupServoArmSilver,
      service.groupServoArmWhite,
      service.groupServoArmExtensionWood,
      service.groupRotatorWood,
      service.groupRotatorSilver,
      service.groupRotatorWhite,
      service.groupRotatorCardboard,
      service.groupRotatorSmartcards,
    ];
    for (const field of fields) {
      expect(field).toBeInstanceOf(NotLoadedObject);
      expect(() => field.setVisible(true)).not.toThrow();
    }
    expect(() => service.setTransparent(true)).not.toThrow();
    expect(() => service.ngOnDestroy()).not.toThrow();
  });

  it('calculates positive content dimensions', () => {
    const size = SccEngine3dService.calcContentSize();
    expect(size.width).toBeGreaterThan(0);
    expect(size.height).toBeGreaterThan(0);
  });
});
