import * as THREE from 'three';
import type { DisposalBag } from './types';

export interface EmpireCheckpoint {
  id: 'zcloud' | 'vault' | 'beach' | 'estate';
  title: string;
  locationLabel: string;
  promptTanglish: string;
  actionLabel: string;
  rewardInr: number;
  x: number;
  z: number;
  radius: number;
  color: string;
  cooldownSec: number;
}

export const EMPIRE_CHECKPOINTS: EmpireCheckpoint[] = [
  {
    id: 'zcloud',
    title: 'ZCloud Digitech Client Deal',
    locationLabel: 'ZCloud HQ Forecourt',
    promptTanglish: 'Enterprise client AI automation contract ready-ah irukku boss! Close pannalama?',
    actionLabel: 'Sign Deal (+₹4.5 Lakh)',
    rewardInr: 450_000,
    x: -10,
    z: 22.8,
    radius: 5.5,
    color: '#22d3ee',
    cooldownSec: 12,
  },
  {
    id: 'vault',
    title: 'Aureon Reserve Dividend',
    locationLabel: 'Currency Vault',
    promptTanglish: 'Sovereign vault yield payout ready! Gold reserve profits-ah collect pannunga.',
    actionLabel: 'Claim Yield (+₹8.0 Lakh)',
    rewardInr: 800_000,
    x: 18,
    z: 10.5,
    radius: 6.0,
    color: '#e0b940',
    cooldownSec: 16,
  },
  {
    id: 'beach',
    title: 'VIP Founder Networking Night',
    locationLabel: 'Aureon Beach Club',
    promptTanglish: 'Investors & creators beach club-la wait pandranga! Host panni deal lock pannunga.',
    actionLabel: 'Host Event (+₹6.0 Lakh)',
    rewardInr: 600_000,
    x: -64,
    z: 102,
    radius: 10.0,
    color: '#f472b6',
    cooldownSec: 15,
  },
  {
    id: 'estate',
    title: 'Estate Asset Appreciation',
    locationLabel: 'Shameer Private Estate',
    promptTanglish: 'Virex Bay waterfront mansion value skyrocket aayiduchu! Equity bonus release pannalama?',
    actionLabel: 'Collect Bonus (+₹12.0 Lakh)',
    rewardInr: 1_200_000,
    x: -142,
    z: 70,
    radius: 10.0,
    color: '#a855f7',
    cooldownSec: 18,
  },
];

export interface EmpireCheckpointsRig {
  update: (elapsed: number) => void;
  findNearby: (x: number, z: number) => EmpireCheckpoint | null;
}

export function buildEmpireCheckpoints(
  scene: THREE.Scene,
  bag: DisposalBag
): EmpireCheckpointsRig {
  const group = new THREE.Group();
  group.name = 'EmpireCheckpoints';
  scene.add(group);

  const rings: { mesh: THREE.Mesh; beam: THREE.Mesh; cp: EmpireCheckpoint }[] = [];

  EMPIRE_CHECKPOINTS.forEach((cp) => {
    const ringMat = bag.addMat(
      new THREE.MeshBasicMaterial({
        color: cp.color,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      })
    );
    const ring = new THREE.Mesh(bag.addGeo(new THREE.RingGeometry(2.1, 2.55, 40)), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cp.x, 0.4, cp.z);
    group.add(ring);

    const beamMat = bag.addMat(
      new THREE.MeshBasicMaterial({
        color: cp.color,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const beam = new THREE.Mesh(bag.addGeo(new THREE.CylinderGeometry(2.2, 2.35, 3.6, 28, 1, true)), beamMat);
    beam.position.set(cp.x, 2.15, cp.z);
    group.add(beam);

    rings.push({ mesh: ring, beam, cp });
  });

  return {
    update(elapsed: number) {
      rings.forEach(({ mesh, beam }, i) => {
        const pulse = 1 + Math.sin(elapsed * 2.8 + i * 1.4) * 0.08;
        mesh.scale.setScalar(pulse);
        (mesh.material as THREE.MeshBasicMaterial).opacity =
          0.56 + Math.sin(elapsed * 3.0 + i) * 0.24;
        (beam.material as THREE.MeshBasicMaterial).opacity =
          0.09 + Math.sin(elapsed * 2.2 + i) * 0.06;
      });
    },
    findNearby(x: number, z: number) {
      for (const cp of EMPIRE_CHECKPOINTS) {
        if (Math.hypot(x - cp.x, z - cp.z) <= cp.radius) {
          return cp;
        }
      }
      return null;
    },
  };
}
