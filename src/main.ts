import { GLTFLoader, OrbitControls } from "three/examples/jsm/Addons.js";
import "./style.css";
import * as THREE from "three";

const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

const scene = new THREE.Scene();
const garage = new THREE.Group();

//LOADERS
const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();

//TEXTURES
const floorTexture = textureLoader.load(
  import.meta.env.BASE_URL + "textures/floor.jpg",
);
const wallTexture = textureLoader.load(
  import.meta.env.BASE_URL + "textures/wall.jpg",
);

floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;
floorTexture.repeat.x = 2;
floorTexture.repeat.y = 2;

wallTexture.wrapS = wallTexture.wrapT = THREE.RepeatWrapping;
wallTexture.repeat.x = 5;
wallTexture.repeat.y = 5;

//AXES HELPER
const axesHelper = new THREE.AxesHelper(10);
axesHelper.visible = false;
scene.add(axesHelper);

//LIGHTS
const ambientLight = new THREE.AmbientLight("white", 0.1);
garage.add(ambientLight);
const light = new THREE.PointLight(0xffa500, 200, 70, 2);
light.castShadow = true;

light.position.x = -14;
light.position.y = 1;
light.position.z = 8;

light.shadow.camera.near = 1;
light.shadow.camera.far = 10;
light.shadow.mapSize.width = 1024;
light.shadow.mapSize.height = 1024;

const lightHelper = new THREE.CameraHelper(light.shadow.camera);
lightHelper.visible = false;
scene.add(lightHelper);

garage.add(light);
const cameraHelper = new THREE.PointLightHelper(light);
cameraHelper.visible = false;
scene.add(cameraHelper);

//PLANE
const planeGeometry = new THREE.BoxGeometry(30, 20);
const mesh = new THREE.MeshStandardMaterial({ map: floorTexture });
planeGeometry.rotateX(-Math.PI * 0.5);
const floor = new THREE.Mesh(planeGeometry, mesh);

garage.add(floor);

//WALL
const wall1Geometry = new THREE.BoxGeometry(30, 15);
const wall1Mesh = new THREE.MeshStandardMaterial({ map: wallTexture });
const wall1 = new THREE.Mesh(wall1Geometry, wall1Mesh);
wall1.receiveShadow = true;

garage.add(wall1);
wall1.position.y = 15 / 2;
wall1.position.z = -10;

//WALL
const wall2Geometry = new THREE.BoxGeometry(20, 15);
const wall2 = new THREE.Mesh(wall2Geometry, wall1Mesh);
garage.add(wall2);
wall2.position.x = 15;
wall2.position.y = 7.5;
wall2.rotation.y = Math.PI * 0.5;
wall2.receiveShadow = true;

//BUGGY
gltfLoader.load(import.meta.env.BASE_URL + "models/Buggy.glb", (gltf) => {
  const model = gltf.scene;
  model.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  model.position.y = 3;
  model.scale.set(5, 5, 5);
  garage.add(model);
});

const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height);
camera.position.z = 20;

// const debugUI = new GUI();
// debugUI.add(wall2.position, "x").name("position x");
// debugUI.add(wall2.position, "y").name("position y");
// debugUI.add(wall2.rotation, "x").name("rotation x");
// debugUI.add(wall2.rotation, "y").name("rotation y");

scene.add(camera);

//CONTROLLER
const control = new OrbitControls(camera, canvas);

const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(sizes.width, sizes.height);
renderer.shadowMap.enabled = true;

garage.position.y = -5;

scene.add(garage);

//RESIZE HANDLER
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;

  // Calculate zoom-out factor based on window size
  const aspectRatio = sizes.width / sizes.height;
  const baseAspect = 16 / 9; // Your default ratio (can tweak)
  const zoomFactor = baseAspect / aspectRatio;

  // Adjust camera distance smoothly
  camera.position.z = 20 * zoomFactor;

  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
const animate = () => {
  renderer.render(scene, camera);
  control.update();
  window.requestAnimationFrame(animate);
};

animate();
