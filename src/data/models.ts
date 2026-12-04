// The six 3D models shown on the experience stage. Each role in portfolioData.ts
// points at one of these by id. To swap a model, drop a new .glb into
// src/assets/models (see `npm run models`) and update its entry here.
import cncUrl from '@/assets/models/cnc.glb?url';
import folderUrl from '@/assets/models/folder.glb?url';
import furnaceUrl from '@/assets/models/furnace.glb?url';
import printerUrl from '@/assets/models/printer.glb?url';
import truckUrl from '@/assets/models/truck.glb?url';
import turbineUrl from '@/assets/models/turbine.glb?url';

export type ModelId = 'folder' | 'printer' | 'cnc' | 'furnace' | 'turbine' | 'truck';

export interface ModelCredit {
  title: string;
  author: string;
  authorUrl: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

/** How the model sits on the stage. Angles are in radians. */
export interface ModelView {
  /** Rotation applied to the raw model before it is measured and centred. */
  pose: [number, number, number];
  /** Resting turntable angle, so the model starts on its best side. */
  yaw: number;
  /** Camera height above the model, as an angle. */
  elevation: number;
  /** Multiplier on the automatic framing. Above 1 moves the camera closer. */
  zoom: number;
  /** Extra turntable rotation applied across the length of the role chapter. */
  sweep: number;
  /**
   * Strength of studio reflections, 1 by default. Dark glossy models (the black
   * truck) need more, or they disappear into the dark stage.
   */
  reflections?: number;
  /** Materials (matched by name) that get a glossy clear coat, like car paint. */
  clearcoat?: RegExp;
  /** Materials (matched by name) that light up as the role is read, like headlights. */
  glow?: RegExp;
}

export interface StageModel {
  id: ModelId;
  name: string;
  url: string;
  credit: ModelCredit;
  view: ModelView;
}

export const models: Record<ModelId, StageModel> = {
  folder: {
    id: 'folder',
    name: 'Document file folder',
    url: folderUrl,
    credit: {
      title: 'Document File Folder',
      author: 'Kami Rapacz',
      authorUrl: 'https://sketchfab.com/kuroderuta',
      sourceUrl: 'https://sketchfab.com/3d-models/document-file-folder-11390179bba7462484d344e2fe22c703',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
    view: { pose: [0, 0, 0], yaw: -0.35, elevation: 0.85, zoom: 1.3, sweep: 0.5 },
  },
  printer: {
    id: 'printer',
    name: 'Resin 3D printer',
    url: printerUrl,
    credit: {
      title: 'Resin 3D Printer',
      author: 'YouniqueĪdeaStudio',
      authorUrl: 'https://sketchfab.com/sinnervoncrawsz',
      sourceUrl: 'https://sketchfab.com/3d-models/resin-3d-printer-b77b9c1c4c1b4a35a867beebeac5de60',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
    view: { pose: [0, 0, 0], yaw: -0.5, elevation: 0.3, zoom: 1, sweep: 0.9 },
  },
  cnc: {
    id: 'cnc',
    name: 'CNC machine',
    url: cncUrl,
    credit: {
      title: 'CNC Machine',
      author: 'Khushbushah',
      authorUrl: 'https://sketchfab.com/Khushbushah',
      sourceUrl: 'https://sketchfab.com/3d-models/cnc-machine-af387e70d78a4ba4886af58dd7aec96b',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
    view: { pose: [0, 0, 0], yaw: 0.35, elevation: 0.24, zoom: 1.05, sweep: 0.8 },
  },
  furnace: {
    id: 'furnace',
    name: 'Gas aluminum furnace',
    url: furnaceUrl,
    credit: {
      title: 'Schaefer Gas Aluminum Furnace',
      author: 'The Schaefer Group',
      authorUrl: 'https://sketchfab.com/schaefergroup',
      sourceUrl: 'https://sketchfab.com/3d-models/schaefer-gas-aluminum-furnace-1ff6be358af648e9aa94de221bad73aa',
      license: 'CC BY-NC-ND 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
    },
    view: { pose: [0, 0, 0], yaw: 0.6, elevation: 0.3, zoom: 1.1, sweep: 0.8 },
  },
  turbine: {
    id: 'turbine',
    name: 'Turbine',
    url: turbineUrl,
    credit: {
      title: 'Turbine-01',
      author: 'Karan.Dhindsa',
      authorUrl: 'https://sketchfab.com/Karan.Dhindsa',
      sourceUrl: 'https://sketchfab.com/3d-models/turbine-01-e03a3c7ce147460e948f56573d1fdf87',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
    view: { pose: [0, 0, 0], yaw: 0.55, elevation: 0.32, zoom: 1.12, sweep: 0.7 },
  },
  truck: {
    id: 'truck',
    name: 'Ford F-150 Raptor',
    url: truckUrl,
    credit: {
      title: 'Ford F150 Raptor',
      author: 'Outlaw Games™',
      authorUrl: 'https://sketchfab.com/Outlaw_Games',
      sourceUrl: 'https://sketchfab.com/3d-models/ford-f150-raptor-5bde9684bf6d40e0902ee8e482ad1063',
      license: 'CC BY-NC 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/',
    },
    view: {
      pose: [0, 0, 0],
      yaw: 2.35,
      elevation: 0.2,
      zoom: 1.25,
      sweep: 1,
      // Black paint vanishes on a dark stage; a clear coat gives it the highlights real paint has.
      reflections: 1.4,
      clearcoat: /^PaletteMaterial/,
      glow: /lights|luces/i,
    },
  },
};
