import * as THREE from 'three';
import type { DisposalBag } from './types';
import { tryLoadModelAsset } from './modelLoader';

/**
 * Builds Shameer's Grand Private Coastal Estate at (-142, 0, 42):
 * - Gated entrance & sweeping private driveway
 * - Multi-wing modern architectural villa (double-height glass living wing,
 *   bedroom/office wing, rooftop entertainment terrace)
 * - Cantilevered infinity pool overlooking the bay
 * - Luxury 3-bay glass showroom garage (loads real hypercar/SUV clones!)
 * - Landscaped palm garden & warm architectural night lighting
 */
export function buildShameerEstate(scene: THREE.Scene, bag: DisposalBag) {
  const estate = new THREE.Group();
  estate.name = 'ShameerPrivateEstate';
  estate.position.set(-142, 0, 42);
  scene.add(estate);

  const plasterMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#e6dfd4', roughness: 0.55, metalness: 0.06 })
  );
  const obsidianMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#111622',
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 0.75,
    })
  );
  const warmGlassMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#ffdca8',
      emissive: '#ffb861',
      emissiveIntensity: 0.42,
      metalness: 0.3,
      roughness: 0.14,
      transparent: true,
      opacity: 0.85,
    })
  );
  const goldMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.92, roughness: 0.2 })
  );
  const lawnMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#214d31', roughness: 0.92 })
  );
  const poolMat = bag.addMat(
    new THREE.MeshPhysicalMaterial({
      color: '#0891b2',
      emissive: '#0e7490',
      emissiveIntensity: 0.35,
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  const deckMat = bag.addMat(
    new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.75 })
  );

  // Landscaped estate grounds pad
  const lawn = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(62, 0.25, 52)), lawnMat);
  lawn.position.y = 0.12;
  lawn.receiveShadow = true;
  estate.add(lawn);

  // Perimeter low architectural privacy walls + grand entrance gate facing east road
  const wallN = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(62, 2.2, 0.6)), plasterMat);
  wallN.position.set(0, 1.2, -25.7);
  const wallW = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.6, 2.2, 52)), plasterMat);
  wallW.position.set(-30.7, 1.2, 0);
  estate.add(wallN, wallW);

  // Monumental Entrance Gate Pillars & Gold Archway
  [-4.2, 4.2].forEach((gz) => {
    const pillar = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.4, 5.2, 1.4)), obsidianMat);
    pillar.position.set(29.5, 2.6, gz);
    pillar.castShadow = true;
    estate.add(pillar);
    const cap = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(1.6, 0.2, 1.6)), goldMat);
    cap.position.set(29.5, 5.25, gz);
    estate.add(cap);
  });
  const gateBar = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(0.35, 0.45, 9.8)), goldMat);
  gateBar.position.set(29.5, 4.85, 0);
  estate.add(gateBar);

  // Sweeping paved driveway from gate to garage
  const drive = new THREE.Mesh(
    bag.addGeo(new THREE.BoxGeometry(26, 0.14, 9)),
    bag.addMat(new THREE.MeshStandardMaterial({ color: '#1b212d', roughness: 0.42 }))
  );
  drive.position.set(17, 0.25, 0);
  drive.receiveShadow = true;
  estate.add(drive);

  // MAIN MANSION — Ground Floor Double-Height Living & AI Studio Wing
  const mainGround = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(24, 5.4, 15)), plasterMat);
  mainGround.position.set(-6, 2.9, -4);
  mainGround.castShadow = true;
  mainGround.receiveShadow = true;
  estate.add(mainGround);

  const glassFront = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(18, 4.4, 0.35)), warmGlassMat);
  glassFront.position.set(-6, 2.6, 3.6);
  estate.add(glassFront);

  // Cantilevered Upper Floor (Bedroom, Home Cinema & Sky Lounge)
  const upperFloor = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(28, 4.6, 13.5)), obsidianMat);
  upperFloor.position.set(-4, 7.9, -3.5);
  upperFloor.castShadow = true;
  estate.add(upperFloor);

  const upperGlass = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(23, 3.4, 0.35)), warmGlassMat);
  upperGlass.position.set(-4, 7.8, 3.35);
  estate.add(upperGlass);

  // Rooftop Entertainment Terrace & Gold Pergola Ribs
  const terraceRim = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(28.4, 0.25, 13.9)), goldMat);
  terraceRim.position.set(-4, 10.3, -3.5);
  estate.add(terraceRim);

  // Luxury 3-Bay Glass Showroom Garage
  const garage = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(14, 4.6, 11)), obsidianMat);
  garage.position.set(12, 2.5, -13);
  garage.castShadow = true;
  estate.add(garage);

  const garageGlass = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(12.2, 3.6, 0.25)), warmGlassMat);
  garageGlass.position.set(12, 2.2, -7.45);
  estate.add(garageGlass);

  // Cantilevered Waterfront Infinity Pool Deck
  const poolDeck = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(26, 0.45, 13)), deckMat);
  poolDeck.position.set(-6, 0.35, 11);
  poolDeck.receiveShadow = true;
  estate.add(poolDeck);

  const poolWater = new THREE.Mesh(bag.addGeo(new THREE.BoxGeometry(18, 0.18, 8.2)), poolMat);
  poolWater.position.set(-6, 0.56, 11.4);
  estate.add(poolWater);

  // Warm mansion accent light
  const estateGlow = new THREE.PointLight('#ffdca8', 48, 42, 1.4);
  estateGlow.position.set(-5, 6.5, 9);
  estate.add(estateGlow);

  // Load real parked hypercar & SUV on the Estate driveway
  tryLoadModelAsset('hypercar', 1.38, 0.32).then((asset) => {
    if (!asset) return;
    asset.root.position.set(12, asset.root.position.y, 1.2);
    asset.root.rotation.y = Math.PI * 0.5;
    estate.add(asset.root);
  });
  tryLoadModelAsset('electric_suv', 1.75, 0.32).then((asset) => {
    if (!asset) return;
    asset.root.position.set(17, asset.root.position.y, -2.5);
    asset.root.rotation.y = Math.PI * 0.5;
    estate.add(asset.root);
  });

  // Real palm trees flanking pool & driveway
  tryLoadModelAsset('palm', 7.2, 0.24).then((asset) => {
    if (!asset) return;
    const spots: [number, number, number][] = [
      [-21, 14, 0.4],
      [9, 14, 1.7],
      [23, 8, 2.2],
      [-22, -12, 0.9],
      [23, -10, 2.9],
    ];
    spots.forEach(([x, z, rot], i) => {
      const clone = i === 0 ? asset.root : asset.root.clone(true);
      clone.position.set(x, 0.24, z);
      clone.rotation.y = rot;
      estate.add(clone);
    });
  });

  return estate;
}
