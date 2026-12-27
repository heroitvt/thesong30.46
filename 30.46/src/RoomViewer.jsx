import React, { Component, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei'
import { BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Path, PlaneGeometry, Quaternion, RepeatWrapping, Shape, SRGBColorSpace, TubeGeometry, Vector3 } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

const colors = {
  wall: '#f2e7db', stone: '#d9c9b7', wood: '#c69b70', darkWood: '#997450',
  fabric: '#c5b49e', linen: '#fff4ea', pink: '#dfacb6', darkPink: '#c27f92',
  brown: '#61524b', cream: '#e7d3bb', brass: '#ae8050', frame: '#554640', door: '#b89878',
}

function woodGrain() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')
  context.fillStyle = '#f9eee5'
  context.fillRect(0, 0, 256, 256)
  for (let line = 0; line < 130; line += 1) {
    const x = (line * 83.7) % 256
    context.strokeStyle = line % 3 ? '#96816c22' : '#9b806154'
    context.lineWidth = line % 5 === 0 ? 1.2 : 0.55
    context.beginPath()
    context.moveTo(x, 0)
    context.bezierCurveTo(x + 6, 83, x - 4, 176, x, 256)
    context.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

const grain = woodGrain()

function Box({ position = [0, 0, 0], size, color, radius = 0, wood = false, rotation, opacity = 1, glow, shadow = true }) {
  const material = <meshStandardMaterial color={color} map={wood ? grain : null} roughness={0.88}
    transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1}
    emissive={glow} emissiveIntensity={glow ? 0.65 : 0} />
  if (radius) return <RoundedBox args={size} radius={radius} smoothness={3} position={position} rotation={rotation}
    castShadow={shadow} receiveShadow>{material}</RoundedBox>
  return <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow>
    <boxGeometry args={size} />{material}
  </mesh>
}

function Ball({ position, scale, color, rotation, glow }) {
  return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
    <sphereGeometry args={[1, 14, 10]} />
    <meshStandardMaterial color={color} roughness={0.8} emissive={glow} emissiveIntensity={glow ? 0.42 : 0} />
  </mesh>
}

function Cylinder({ position, top, bottom = top, height, color, rotation, glow }) {
  return <mesh position={position} rotation={rotation} castShadow receiveShadow>
    <cylinderGeometry args={[top, bottom, height, 22]} />
    <meshStandardMaterial color={color} roughness={0.78} emissive={glow} emissiveIntensity={glow ? 0.7 : 0} />
  </mesh>
}

const wing = new Shape()
wing.moveTo(0, 0)
wing.bezierCurveTo(0.05, 0.22, 0.37, 0.36, 0.46, 0.26)
wing.bezierCurveTo(0.54, 0.16, 0.37, 0.015, 0.19, -0.02)
wing.bezierCurveTo(0.38, -0.04, 0.36, -0.24, 0.21, -0.23)
wing.bezierCurveTo(0.1, -0.22, 0.025, -0.09, 0, 0)

function ButterflyWing({ side, light = false }) {
  return <group scale={[side, 1, 1]}>
    <mesh>
      <shapeGeometry args={[wing, 16]} />
      <meshStandardMaterial side={DoubleSide} color={light ? '#fff0c9' : colors.darkPink} roughness={0.76}
        emissive={light ? '#ffbb58' : '#000000'} emissiveIntensity={light ? 0.7 : 0} />
    </mesh>
    {[0, 1, 2].map((stripe) => <Ball key={stripe} position={[0.18 + stripe * 0.057, 0.046 + stripe * 0.048, 0.007]}
      scale={[0.125, 0.008, 0.003]} rotation={[0, 0, 0.34 + stripe * 0.12]} color={light ? '#fff1d3' : '#f6c2c7'} />)}
  </group>
}

function Butterfly({ position, rotation, scale = 1, light = false }) {
  return <group position={position} rotation={rotation} scale={scale}>
    <ButterflyWing side={-1} light={light} />
    <ButterflyWing side={1} light={light} />
    <Ball position={[0, 0.035, 0.01]} scale={[0.024, 0.12, 0.022]} color={light ? '#d49a57' : '#a76275'} />
  </group>
}

function FlowerVase({ position, scale = 1 }) {
  return <group position={position} scale={scale}>
    <Cylinder position={[0, 0.075, 0]} top={0.07} bottom={0.084} height={0.15} color="#ebe3db" />
    {[-2, -1, 0, 1, 2].map((stem) => <group key={stem} position={[stem * 0.024, 0.15, Math.sin(stem) * 0.038]} rotation={[0.18 * stem, 0, -0.25 * stem]}>
      <Cylinder position={[0, 0.105, 0]} top={0.006} height={0.21} color="#657550" />
      <Ball position={[0.04, 0.12, 0]} scale={[0.054, 0.019, 0.018]} rotation={[0, 0, 0.52]} color="#778461" />
      {[0, 1, 2, 3, 4].map((petal) => <Ball key={petal} position={[Math.cos(petal * 1.257) * 0.032, 0.22 + Math.sin(petal * 1.257) * 0.029, 0]}
        scale={[0.024, 0.023, 0.016]} color={stem % 2 ? '#e19aa6' : '#f4c4c7'} />)}
      <Ball position={[0, 0.22, 0.017]} scale={[0.013, 0.013, 0.01]} color="#bb8062" />
    </group>)}
  </group>
}

function FlowerPillow() {
  return <group position={[-2.35, 0.8, -1.01]} rotation={[-0.5, 0, -0.18]}>
    {Array.from({ length: 8 }, (_, index) => {
      const angle = index * Math.PI / 4
      return <Ball key={index} position={[Math.cos(angle) * 0.15, Math.sin(angle) * 0.15, 0]}
        scale={[0.142, 0.086, 0.08]} rotation={[0, 0, angle]} color={colors.darkPink} />
    })}
    <Ball position={[0, 0, 0.048]} scale={[0.107, 0.107, 0.05]} color="#e7b2b9" />
  </group>
}

function Bed() {
  return <group position={[0.12, 0, 0]}>
    <Box position={[-2.3, 0.18, -0.9]} size={[1.84, 0.33, 2.1]} color={colors.wood} radius={0.045} wood />
    <Box position={[-2.3, 0.55, -1.98]} size={[1.89, 1.08, 0.15]} color={colors.fabric} radius={0.055} />
    <Box position={[-2.3, 0.43, -0.88]} size={[1.8, 0.23, 2.03]} color={colors.linen} radius={0.07} />
    <Box position={[-2.3, 0.565, -0.72]} size={[1.83, 0.14, 1.7]} color={colors.pink} radius={0.065} />
    <Box position={[-2.3, 0.61, -0.37]} size={[1.87, 0.11, 1.02]} color={colors.linen} radius={0.05} />
    <Box position={[-2.3, 0.49, 0.125]} size={[1.87, 0.3, 0.095]} color={colors.linen} radius={0.045} />
    <Box position={[-3.215, 0.49, -0.36]} size={[0.09, 0.29, 1.04]} color={colors.linen} radius={0.042} />
    {[-2.75, -1.86].map((x) => <group key={x}>
      <Box position={[x, 0.72, -1.66]} size={[0.78, 0.44, 0.19]} color={colors.pink} radius={0.085} rotation={[0.34, 0, 0]} />
      <Box position={[x, 0.69, -1.45]} size={[0.68, 0.35, 0.18]} color={colors.linen} radius={0.08} rotation={[0.38, 0, 0]} />
    </group>)}
    <FlowerPillow />
    <Box position={[-1.14, 0.22, -1.82]} size={[0.39, 0.44, 0.45]} color={colors.wood} wood />
    <Box position={[-1.14, 0.29, -1.584]} size={[0.31, 0.126, 0.035]} color="#e0ba8e" wood />
    <Cylinder position={[-1.16, 0.46, -1.83]} top={0.11} height={0.038} color={colors.brass} />
    <Cylinder position={[-1.16, 0.55, -1.83]} top={0.022} height={0.16} color={colors.brass} />
    <Cylinder position={[-1.16, 0.69, -1.83]} top={0.085} bottom={0.15} height={0.17} color="#fff0c1" glow="#f4bd68" />
    <pointLight position={[-1.16, 0.76, -1.75]} intensity={5} distance={2} color="#ffcc87" />
  </group>
}

function Sofa() {
  return <group position={[0.29, 0, -1.65]}>
    <Box position={[0, 0.23, 0]} size={[2.08, 0.33, 0.86]} color="#aa9b89" radius={0.06} />
    <Box position={[0, 0.56, -0.35]} size={[2.08, 0.59, 0.18]} color={colors.fabric} radius={0.065} />
    {[-0.94, 0.94].map((x) => <Box key={x} position={[x, 0.42, 0.02]} size={[0.21, 0.45, 0.83]} color={colors.fabric} radius={0.06} />)}
    {[-0.56, 0, 0.56].map((x) => <group key={x}>
      <Box position={[x, 0.433, 0.048]} size={[0.55, 0.16, 0.67]} color="#e0d1bd" radius={0.065} />
      <Box position={[x, 0.66, -0.24]} size={[0.55, 0.43, 0.17]} color="#d3c4af" radius={0.067} rotation={[0.14, 0, 0]} />
    </group>)}
    <Box position={[-0.68, 0.68, -0.02]} size={[0.36, 0.38, 0.13]} color={colors.pink} radius={0.064} rotation={[0.28, -0.12, 0.22]} />
    <Box position={[0.68, 0.66, -0.08]} size={[0.31, 0.32, 0.12]} color={colors.linen} radius={0.055} rotation={[0.3, 0, -0.2]} />
    <mesh position={[0, 0.018, 1.04]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.79, 1]} receiveShadow>
      <circleGeometry args={[1, 42]} /><meshStandardMaterial color="#d5a6ad" roughness={1} />
    </mesh>
    <CloverTable position={[0.02, 0.02, 1.11]} turn={-0.17} scale={0.9} />
  </group>
}

function createFloorLampShade() {
  const profile = [0.073, 0.105, 0.062, 0.111, 0.061, 0.113, 0.071]
  const positions = []
  const indices = []
  const heightSteps = 72
  const ringSteps = 72
  for (let row = 0; row <= heightSteps; row += 1) {
    const height = row / heightSteps
    const segment = Math.min(profile.length - 2, Math.floor(height * (profile.length - 1)))
    const t = height * (profile.length - 1) - segment
    const blend = t * t * (3 - 2 * t)
    const radius = profile[segment] + (profile[segment + 1] - profile[segment]) * blend
    const twist = 0.25 * Math.sin(height * 2 * Math.PI)
    for (let column = 0; column <= ringSteps; column += 1) {
      const angle = column / ringSteps * 2 * Math.PI
      const pleat = 1 + 0.125 * Math.cos(angle * 8 + twist * 8)
      positions.push(
        Math.cos(angle) * radius * pleat + 0.017 * Math.sin(height * 5 * Math.PI),
        0.042 + 1.72 * height,
        Math.sin(angle) * radius * pleat,
      )
      if (row && column) {
        const vertex = row * (ringSteps + 1) + column
        const below = vertex - ringSteps - 1
        indices.push(below - 1, vertex - 1, vertex, below - 1, vertex, below)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const floorLampShade = createFloorLampShade()

function SofaFloorLamp() {
  return <group position={[1.54, 0, -1.88]}>
    <Cylinder position={[0, 0.021, 0]} top={0.086} height={0.042} color="#cab28e" />
    <mesh geometry={floorLampShade}>
      <meshStandardMaterial color="#fff1d5" emissive="#ffcf85" emissiveIntensity={0.51}
        roughness={0.89} side={DoubleSide} />
    </mesh>
    <Cylinder position={[0, 1.757, 0]} top={0.067} height={0.012} color="#fff0ce" glow="#ffd48b" />
    <pointLight position={[0, 0.65, -0.022]} intensity={4.8} distance={1.55} color="#ffc37f" />
    <pointLight position={[0, 1.41, -0.022]} intensity={5.2} distance={1.65} color="#ffd29a" />
  </group>
}

function WallArt({ x, y, width = 0.56, small = false, children }) {
  return <group position={[x, y, -2.093]}>
    <Box size={[width, small ? 0.47 : 0.65, 0.038]} color="#cdac8a" />
    <Box position={[0, 0, 0.024]} size={[width - 0.044, small ? 0.423 : 0.603, 0.018]} color="#fff1e5" />
    {children ?? <Butterfly position={[0, 0.02, 0.039]} rotation={[0, 0, small ? 0.28 : -0.29]} scale={small ? 0.34 : 0.5} />}
  </group>
}

const mirrorOutline = new Shape()
mirrorOutline.moveTo(-0.15, -0.71)
for (let curve = 0; curve < 4; curve += 1) {
  const y = -0.71 + 0.32 * curve
  mirrorOutline.bezierCurveTo(-0.33, y + 0.09, -0.08, y + 0.24, -0.19, y + 0.32)
}
mirrorOutline.bezierCurveTo(-0.34, 0.77, 0.34, 0.77, 0.19, 0.57)
for (let curve = 0; curve < 4; curve += 1) {
  const y = 0.57 - 0.32 * curve
  mirrorOutline.bezierCurveTo(0.08, y - 0.08, 0.33, y - 0.23, 0.15, y - 0.32)
}
mirrorOutline.closePath()

function Mirror({ position }) {
  return <group position={position} scale={[1.16, 1.16, 1]}>
    <mesh>
      <shapeGeometry args={[mirrorOutline, 16]} />
      <meshStandardMaterial color="#efcf93" emissive="#e6a958" emissiveIntensity={0.44} />
    </mesh>
    <mesh position={[0, 0, 0.008]} scale={[0.89, 0.96, 1]}>
      <shapeGeometry args={[mirrorOutline, 16]} />
      <meshStandardMaterial color="#bdb6ad" metalness={0.27} roughness={0.28} />
    </mesh>
  </group>
}

const caladiumLeaf = new Shape()
caladiumLeaf.moveTo(0, 0.016)
caladiumLeaf.bezierCurveTo(-0.102, 0.096, -0.172, 0.003, -0.127, -0.072)
caladiumLeaf.bezierCurveTo(-0.099, -0.119, -0.017, -0.142, 0, -0.19)
caladiumLeaf.bezierCurveTo(0.017, -0.142, 0.099, -0.119, 0.127, -0.072)
caladiumLeaf.bezierCurveTo(0.172, 0.003, 0.102, 0.096, 0, 0.016)

function MirrorPlant({ position }) {
  const stems = [
    { height: 0.32, turn: 0.55, depth: -0.025, scale: 0.76 },
    { height: 0.42, turn: 0.22, depth: 0.026, scale: 0.78 },
    { height: 0.49, turn: -0.17, depth: -0.042, scale: 0.79 },
    { height: 0.35, turn: -0.54, depth: 0.018, scale: 0.76 },
    { height: 0.29, turn: -0.72, depth: 0.075, scale: 0.64 },
  ]

  return <group position={position}>
    {[0, 1, 2, 3].map((index) => (
      <Cylinder key={index} position={[Math.cos(index * Math.PI / 2) * 0.102, 0.105, Math.sin(index * Math.PI / 2) * 0.102]}
        top={0.011} height={0.21} color={colors.wood} />
    ))}
    <Cylinder position={[0, 0.094, 0]} top={0.115} height={0.021} color={colors.wood} />
    <Cylinder position={[0, 0.19, 0]} top={0.096} bottom={0.078} height={0.17} color={colors.linen} />
    <Cylinder position={[0, 0.277, 0]} top={0.086} height={0.008} color="#66523f" />
    {stems.map(({ height, turn, depth, scale }, index) => (
      <group key={turn} position={[0, 0.278, depth * 0.5]} rotation={[depth * 2, 0, turn]}>
        <Cylinder position={[0, height / 2, 0]} top={0.0045} bottom={0.007} height={height} color="#758055" />
        <group position={[0, height, 0]} rotation={[0.48, depth * 4, -turn * 1.28]} scale={scale}>
          <mesh castShadow>
            <shapeGeometry args={[caladiumLeaf, 16]} />
            <meshStandardMaterial side={2} color={index % 2 ? '#cf788e' : '#e09bac'} roughness={0.79} />
          </mesh>
          <Ball position={[0, -0.08, 0.002]} scale={[0.005, 0.088, 0.004]} color="#ae5f73" />
          {[-1, 1].map((side) => <Ball key={side} position={[side * 0.044, -0.044, 0.003]}
            scale={[0.057, 0.003, 0.002]} rotation={[0, 0, side * 0.53]} color="#edb2bd" />)}
        </group>
      </group>
    ))}
  </group>
}

const bedsideTableShape = new Shape()
bedsideTableShape.moveTo(0, 0.31)
bedsideTableShape.bezierCurveTo(-0.15, 0.31, -0.39, 0.035, -0.33, -0.15)
bedsideTableShape.bezierCurveTo(-0.29, -0.29, 0.19, -0.31, 0.32, -0.19)
bedsideTableShape.bezierCurveTo(0.43, -0.08, 0.15, 0.30, 0, 0.31)

function createTableclothDrape() {
  const rim = bedsideTableShape.getSpacedPoints(84)
  const positions = []
  const uvs = []
  const indices = []
  const rows = 6
  for (let row = 0; row <= rows; row += 1) {
    const drop = row / rows
    rim.forEach(({ x, y }, index) => {
      const around = index / (rim.length - 1)
      const phase = around * Math.PI * 2
      const flare = 1 + drop * (0.085 + 0.058 * Math.cos(phase * 14))
      const hem = 0.17 + 0.043 * Math.cos(phase * 3) + 0.018 * Math.cos(phase * 28)
      positions.push(x * flare, 0.537 + drop * (hem - 0.537), -y * flare)
      uvs.push(around * 9, 1 - drop)
      if (row && index) {
        const vertex = row * rim.length + index
        indices.push(vertex - rim.length - 1, vertex - 1, vertex, vertex - rim.length - 1, vertex, vertex - rim.length)
      }
    })
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function createLaceTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  context.fillStyle = '#efe5d5'
  context.fillRect(0, 0, 128, 128)
  context.strokeStyle = '#c9b9a3'
  context.lineWidth = 1.25
  for (let x = 0; x <= 128; x += 32) {
    for (let y = 0; y <= 128; y += 24) {
      context.beginPath()
      context.ellipse(x + (y % 48 ? 16 : 0), y, 9, 7, 0, 0, Math.PI * 2)
      context.stroke()
    }
  }
  context.strokeStyle = '#faf6ed'
  context.lineWidth = 2
  context.strokeRect(0, 4, 128, 7)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

const tableclothDrape = createTableclothDrape()
const laceTexture = createLaceTexture()

function BedsideTable() {
  return <group position={[-3.58, 0, -1.61]} rotation={[0, -0.15, 0]}>
    {[[-0.22, 0.13], [0.21, 0.13], [0, -0.19]].map(([x, z]) => (
      <Cylinder key={x} position={[x, 0.25, z]} top={0.022} bottom={0.017} height={0.5} color={colors.wood} />
    ))}
    <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <extrudeGeometry args={[bedsideTableShape, { depth: 0.037, bevelEnabled: false }]} />
      <meshStandardMaterial color={colors.linen} roughness={0.95} />
    </mesh>
    <mesh geometry={tableclothDrape} castShadow receiveShadow>
      <meshStandardMaterial map={laceTexture} side={DoubleSide} roughness={1} />
    </mesh>
    <FlowerVase position={[-0.172, 0.537, -0.063]} scale={0.89} />
    <group position={[0.105, 0.537, 0.045]} rotation={[0, -0.12, 0]}>
      <Box position={[0, 0.021, 0]} size={[0.245, 0.041, 0.198]} color="#ba986c" wood radius={0.013} />
      {[-1, 1].map((side) => <group key={side}>
        <Box position={[0.115 * side, 0.044, 0]} size={[0.019, 0.05, 0.197]} color="#c7a87f" wood />
        <Box position={[0, 0.044, 0.091 * side]} size={[0.23, 0.05, 0.017]} color="#c7a87f" wood />
        <Box position={[0, 0.07, 0.091 * side]} size={[0.244, 0.015, 0.023]} color="#f4e8d9" radius={0.006} />
        <Cylinder position={[0.046 * side, 0.094, 0]} top={0.041} height={0.146} color={side > 0 ? '#eedbd3' : '#fbf4e9'} rotation={[Math.PI / 2, 0, 0]} />
        <mesh position={[0.046 * side, 0.094, 0.074]}>
          <torusGeometry args={[0.022, 0.005, 6, 16]} />
          <meshStandardMaterial color={side > 0 ? '#d3b6ab' : '#dbccba'} roughness={1} />
        </mesh>
      </group>)}
    </group>
  </group>
}

const diningSeat = new Shape()
diningSeat.moveTo(-0.219, -0.208)
diningSeat.quadraticCurveTo(0, -0.233, 0.219, -0.208)
diningSeat.quadraticCurveTo(0.25, -0.201, 0.237, -0.142)
diningSeat.lineTo(0.2, 0.153)
diningSeat.quadraticCurveTo(0.186, 0.199, 0, 0.201)
diningSeat.quadraticCurveTo(-0.186, 0.199, -0.2, 0.153)
diningSeat.lineTo(-0.237, -0.142)
diningSeat.quadraticCurveTo(-0.25, -0.201, -0.219, -0.208)

function createChairBackrest() {
  const curve = new CatmullRomCurve3([
    [-0.222, 0.665, 0.106], [-0.244, 0.735, -0.037], [-0.188, 0.791, -0.209],
    [0, 0.815, -0.264], [0.188, 0.791, -0.209], [0.244, 0.735, -0.037], [0.222, 0.665, 0.106],
  ].map((point) => new Vector3(...point)))
  const positions = []
  const uvs = []
  const indices = []
  const steps = 40
  const sides = 12
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps
    const center = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const sideVector = new Vector3(tangent.z, 0, -tangent.x).normalize()
    const up = new Vector3().crossVectors(tangent, sideVector).normalize()
    const halfHeight = 0.028 + 0.018 * Math.sin(t * Math.PI)
    for (let side = 0; side <= sides; side += 1) {
      const angle = side / sides * Math.PI * 2
      const point = center.clone()
        .addScaledVector(sideVector, Math.cos(angle) * 0.015)
        .addScaledVector(up, Math.sin(angle) * halfHeight)
      positions.push(point.x, point.y, point.z)
      uvs.push(side / sides, t)
      if (step && side) {
        const vertex = step * (sides + 1) + side
        const previousRing = vertex - sides - 1
        indices.push(previousRing - 1, vertex, vertex - 1, previousRing - 1, previousRing, vertex)
      }
    }
  }
  const end = steps * (sides + 1)
  for (let side = 1; side < sides - 1; side += 1) {
    indices.push(0, side + 1, side, end, end + side, end + side + 1)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const diningChairBackrest = createChairBackrest()
const diningChairLegs = [-1, 1].flatMap((side) => [
  [[0.248 * side, 0.016, 0.253], [0.222 * side, 0.665, 0.106]],
  [[0.225 * side, 0.016, -0.265], [0.178 * side, 0.784, -0.215]],
]).map(([foot, joint]) => {
  const bottom = new Vector3(...foot)
  const top = new Vector3(...joint)
  const direction = top.clone().sub(bottom)
  return {
    center: bottom.lerp(top, 0.5),
    length: direction.length(),
    rotation: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()),
  }
})
const chairOak = '#ac7a4e'

function DiningChair({ position, turn = 0 }) {
  return <group position={position} rotation={[0, turn, 0]}>
    {diningChairLegs.map(({ center, length, rotation }, index) => (
      <mesh key={index} position={center} quaternion={rotation} castShadow receiveShadow>
        <cylinderGeometry args={[0.026, 0.017, length, 12]} />
        <meshStandardMaterial color={chairOak} map={grain} roughness={0.69} />
      </mesh>
    ))}
    <mesh position={[0, 0.424, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <extrudeGeometry args={[diningSeat, { depth: 0.031, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.008, bevelSegments: 3 }]} />
      <meshStandardMaterial color="#ba895a" map={grain} roughness={0.74} />
    </mesh>
    <mesh geometry={diningChairBackrest} castShadow receiveShadow>
      <meshStandardMaterial color={chairOak} map={grain} roughness={0.68} side={DoubleSide} />
    </mesh>
  </group>
}

function Dining() {
  return <group position={[0.07, 0, 1.53]} rotation={[0, Math.PI / 2, 0]}>
    {[-0.32, 0.32].map((x) => <group key={x}>
      <DiningChair position={[x, 0, -0.58]} />
      <DiningChair position={[x, 0, 0.58]} turn={Math.PI} />
    </group>)}
    {[-0.49, 0.49].flatMap((x) => [-0.29, 0.29].map((z) => <Box key={x + ':' + z} position={[x, 0.36, z]}
      size={[0.058, 0.72, 0.058]} color={colors.darkWood} wood />))}
    <Box position={[0, 0.745, 0]} size={[1.21, 0.08, 0.76]} color={colors.wood} radius={0.022} wood />
    <Box position={[0, 0.797, 0]} size={[1.26, 0.027, 0.82]} color={colors.linen} radius={0.012} />
    {[-0.397, 0.397].map((z) => <Box key={z} position={[0, 0.647, z]} size={[1.23, 0.29, 0.022]} color="#f4e9db" />)}
    {[-0.39, 0.39].map((x) => <group key={x}>
      <Cylinder position={[x, 0.82, 0]} top={0.1} height={0.014} color="#decbbb" />
      <Cylinder position={[x, 0.831, 0]} top={0.073} height={0.01} color="#fff7e9" />
    </group>)}
    <FlowerVase position={[0.06, 0.812, -0.03]} />
    <Butterfly position={[-0.23, 2.25, 0.01]} rotation={[0.38, -0.48, 0.25]} scale={0.54} light />
    <Butterfly position={[0.18, 2.08, 0.11]} rotation={[-0.42, 0.29, -0.16]} scale={0.64} light />
    <pointLight position={[0, 2.1, 0]} intensity={7} distance={3} color="#ffdb9b" />
  </group>
}

function Kitchen() {
  return <group position={[3.03, 0, 1.89]} rotation={[0, Math.PI, 0]}>
    <Box position={[0, 0.438, 0]} size={[1.9, 0.88, 0.62]} color={colors.wood} wood />
    <Box position={[0, 0.89, -0.01]} size={[1.96, 0.072, 0.69]} color="#e8dac9" />
    <Box position={[0, 1.24, -0.315]} size={[1.93, 0.67, 0.05]} color="#ada488" />
    <Box position={[0, 1.88, -0.104]} size={[1.95, 0.57, 0.46]} color={colors.wood} wood />
    <Box position={[0, 1.59, 0.07]} size={[1.89, 0.021, 0.028]} color="#ffe3ad" glow="#ffb44b" />
    <pointLight position={[0, 1.52, 0.04]} intensity={6} distance={2.8} color="#ffcb76" />
    {[-0.62, 0, 0.62].map((x) => <group key={x}>
      <Box position={[x, 0.48, 0.32]} size={[0.59, 0.73, 0.033]} color="#d2af8a" wood />
      <Box position={[x, 1.88, 0.138]} size={[0.59, 0.54, 0.034]} color="#c9a989" wood />
      <Box position={[x, 0.745, 0.352]} size={[0.15, 0.017, 0.026]} color={colors.brass} />
    </group>)}
    <Box position={[-0.48, 0.934, 0.03]} size={[0.52, 0.015, 0.42]} color="#8e8c84" radius={0.005} />
    <Box position={[-0.48, 0.943, 0.03]} size={[0.42, 0.008, 0.32]} color="#6f6f68" radius={0.003} />
    <Cylinder position={[-0.48, 1.035, -0.19]} top={0.022} height={0.22} color="#aeb0a7" />
    <Cylinder position={[-0.48, 1.143, -0.135]} top={0.022} height={0.13} color="#aeb0a7" rotation={[Math.PI / 2, 0, 0]} />
    <Box position={[0.5, 0.937, 0.03]} size={[0.59, 0.018, 0.45]} color="#423b38" />
    <Cylinder position={[0.39, 0.954, 0.025]} top={0.12} height={0.012} color="#675352" />
    <Cylinder position={[0.62, 0.954, 0.025]} top={0.087} height={0.012} color="#675352" />
  </group>
}

// Floor-plan points are in world [x, z] coordinates, from the TV wall to the bed wall.
const balconyDoor = [-4, 2.24]
const glassCorner = [-4, 0.57]
const glassEnd = [-5.25, -1.56]
const bedroomCorner = [-4, -2.24]
const railStart = [-5.62, 3.05]
const railEnd = [-5.62, -1.36]
const balconyOutline = [balconyDoor, railStart, railEnd, glassEnd, glassCorner]

function floorShape(points) {
  const shape = new Shape()
  shape.moveTo(points[0][0], -points[0][1])
  points.slice(1).forEach(([x, z]) => shape.lineTo(x, -z))
  shape.closePath()
  return shape
}

function clipAtZ(points, limit, keepAbove) {
  return points.flatMap(([x, z], index) => {
    const [previousX, previousZ] = points.at(index - 1)
    const inside = keepAbove ? z >= limit : z <= limit
    const previousInside = keepAbove ? previousZ >= limit : previousZ <= limit
    if (inside === previousInside) return inside ? [[x, z]] : []
    const intersection = [previousX + (x - previousX) * (limit - previousZ) / (z - previousZ), limit]
    return inside ? [intersection, [x, z]] : [intersection]
  })
}

const balconyFloor = floorShape(balconyOutline)
const angledRoomFloor = floorShape([glassCorner, glassEnd, bedroomCorner])
const deckBoards = Array.from({ length: 37 }, (_, index) => {
  const z = railEnd[1] + index * 0.12
  const strip = clipAtZ(clipAtZ(balconyOutline, z + 0.003, true), z + 0.116, false)
  return strip.length >= 3 ? { shape: floorShape(strip), color: index % 3 ? '#ceb196' : '#bd9c81' } : null
}).filter(Boolean)

function AlongEdge({ from, to, children }) {
  const [x, z] = from
  const dx = to[0] - x
  const dz = to[1] - z
  return <group position={[x, 0, z]} rotation={[0, Math.atan2(-dz, dx), 0]}>
    {children(Math.hypot(dx, dz))}
  </group>
}

function GlassSection({ from, to, panels, includeEnd = true }) {
  return <AlongEdge from={from} to={to}>{(length) => <>
    {[0.027, 2.48].map((y) => <Box key={y} position={[length / 2, y, 0]} size={[length + 0.027, 0.055, 0.065]}
      color={colors.frame} />)}
    {Array.from({ length: panels + Number(includeEnd) }, (_, index) => (
      <Box key={index} position={[length * index / panels, 1.25, 0]} size={[0.046, 2.46, 0.063]} color={colors.frame} />
    ))}
    <Box position={[length / 2, 1.25, 0]} size={[length - 0.04, 2.39, 0.017]} color="#c7dedb" opacity={0.14} shadow={false} />
  </>}</AlongEdge>
}

function bentTube(points, radius, segments = 20, closed = false) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)), closed)
  return new TubeGeometry(curve, segments, radius, 6, closed)
}

function chairRimPoint(angle) {
  return [0.402 * Math.cos(angle), 0.714 - 0.226 * Math.sin(angle), 0.357 * Math.sin(angle)]
}

const chairRim = bentTube(Array.from({ length: 36 }, (_, index) => chairRimPoint(index * Math.PI / 18)), 0.013, 72, true)
const chairSeatRing = bentTube(Array.from({ length: 20 }, (_, index) => {
  const angle = index * Math.PI / 10
  return [0.112 * Math.cos(angle), 0.397 - 0.017 * Math.sin(angle), 0.085 * Math.sin(angle) - 0.047]
}), 0.008, 36, true)
const chairSpokes = Array.from({ length: 52 }, (_, index) => {
  const angle = index * Math.PI / 26
  const [x, y, z] = chairRimPoint(angle)
  return bentTube([
    [x, y, z],
    [x * 0.79, y * 0.68 + 0.125, z * 0.77 - 0.014],
    [x * 0.46, y * 0.29 + 0.274, z * 0.48 - 0.032],
    [0.112 * Math.cos(angle), 0.397 - 0.017 * Math.sin(angle), 0.085 * Math.sin(angle) - 0.047],
  ], 0.0034, 7)
})
const chairFeet = [-1, 1].map((side) => bentTube([
  [0.183 * side, 0.421, -0.128], [0.225 * side, 0.167, -0.251], [0.25 * side, 0.023, -0.277],
  [0.251 * side, 0.019, -0.218], [0.251 * side, 0.019, 0.229], [0.243 * side, 0.042, 0.274],
  [0.216 * side, 0.228, 0.198], [0.175 * side, 0.424, 0.107],
], 0.012))

const cloverPoints = Array.from({ length: 64 }, (_, index) => {
  const angle = index * Math.PI / 32
  const radius = 0.255 + 0.034 * Math.cos(angle * 4)
  return [radius * Math.cos(angle), radius * Math.sin(angle)]
})
const cloverTop = new Shape()
cloverTop.moveTo(...cloverPoints[0])
cloverPoints.slice(1).forEach((point) => cloverTop.lineTo(...point))
cloverTop.closePath()
const cloverRim = bentTube(cloverPoints.map(([x, y]) => [x, 0.568, -y]), 0.008, 80, true)
const cloverLegs = [-1, 1].map((side) => bentTube([
  [0.161 * side, 0.53, -0.132], [0.184 * side, 0.25, -0.147], [0.205 * side, 0.023, -0.135],
  [0.211 * side, 0.018, -0.103], [0.211 * side, 0.018, 0.103], [0.205 * side, 0.023, 0.135],
  [0.184 * side, 0.25, 0.147], [0.161 * side, 0.53, 0.132],
], 0.012))
const shelfLip = bentTube(Array.from({ length: 36 }, (_, index) => {
  const angle = index * Math.PI / 18
  return [0.207 * Math.cos(angle), 0.204, 0.207 * Math.sin(angle)]
}), 0.007, 48, true)

const glassesRims = [-1, 1].map((side) => bentTube(Array.from({ length: 24 }, (_, index) => {
  const angle = index * Math.PI / 12
  return [0.033 * side + 0.029 * Math.cos(angle), 0, 0.018 * Math.sin(angle)]
}), 0.0019, 32, true))
const glassesArms = [-1, 1].map((side) => bentTube([
  [0.061 * side, 0, -0.005], [0.062 * side, 0.006, 0.026], [0.021 * side, 0.003, 0.038],
], 0.0018))

function BalconyFurniture() {
  return <>
    <group position={[-4.93, 0, 0.08]} rotation={[0, -0.66, 0]}>
      {[chairRim, chairSeatRing, ...chairFeet, ...chairSpokes].map((geometry) => (
        <mesh key={geometry.id} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color="#f7f1eb" roughness={0.55} />
        </mesh>
      ))}
      <group position={[0, 0.591, -0.097]} rotation={[-0.55, 0, -0.15]}>
        <Box size={[0.49, 0.47, 0.151]} color="#e49eb3" radius={0.072} />
        {Array.from({ length: 13 }, (_, index) => <Ball key={index} position={[-0.19 + index * 0.032, 0, 0.073]}
          scale={[0.006, 0.192, 0.008]} color={index % 2 ? '#ecc1c9' : '#dc91ab'} />)}
      </group>
    </group>
    <CloverTable position={[-4.85, 0, 1.039]} turn={0.19} />
  </>
}

function CloverTable({ position, turn = 0, scale = 1 }) {
  return <group position={position} rotation={[0, turn, 0]} scale={scale}>
      <mesh position={[0, 0.535, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <extrudeGeometry args={[cloverTop, { depth: 0.028, bevelEnabled: false }]} />
        <meshStandardMaterial color="#fffaf5" roughness={0.53} />
      </mesh>
      <Cylinder position={[0, 0.192, 0]} top={0.208} height={0.025} color="#fff8ef" />
      {[cloverRim, ...cloverLegs, shelfLip].map((geometry) => (
        <mesh key={geometry.id} geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial color="#fff6ef" roughness={0.55} />
        </mesh>
      ))}
      <group position={[-0.035, 0.565, -0.055]} rotation={[0, -0.26, 0]}>
        <Box position={[0, 0.013, 0]} size={[0.172, 0.026, 0.121]} color="#e2d7cc" />
        <Box position={[0, 0.028, 0]} size={[0.178, 0.005, 0.126]} color="#f8f1e7" />
        <Box position={[-0.066, 0.031, 0]} size={[0.028, 0.004, 0.126]} color="#aca6a1" />
        <Box position={[0.021, 0.031, -0.02]} size={[0.069, 0.004, 0.006]} color="#aa9483" />
      </group>
      <group position={[0.055, 0.568, 0.074]} rotation={[0, -0.31, 0]}>
        {[...glassesRims, ...glassesArms].map((geometry) => (
          <mesh key={geometry.id} geometry={geometry}><meshStandardMaterial color="#363135" /></mesh>
        ))}
        <Box position={[0, 0.001, -0.004]} size={[0.014, 0.004, 0.004]} color="#363135" />
      </group>
  </group>
}

function Balcony() {
  return <group>
    <mesh position={[0, -0.222, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry args={[balconyFloor, { depth: 0.2, bevelEnabled: false }]} />
      <meshStandardMaterial color="#b99d85" />
    </mesh>
    <mesh position={[0, -0.222, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <extrudeGeometry args={[angledRoomFloor, { depth: 0.221, bevelEnabled: false }]} />
      <meshStandardMaterial color="#e7daca" />
    </mesh>
    {deckBoards.map(({ shape, color }, index) => (
      <mesh key={index} position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <shapeGeometry args={[shape]} /><meshStandardMaterial color={color} />
      </mesh>
    ))}
    <AlongEdge from={railStart} to={railEnd}>{(length) => <>
      <Box position={[length / 2, 0.5, 0]} size={[length, 0.94, 0.028]} color="#bad5d0" opacity={0.28} shadow={false} />
      <Box position={[length / 2, 0.99, 0]} size={[length, 0.046, 0.066]} color={colors.brown} />
      {[0, 1, 2, 3].map((index) => <Box key={index} position={[length * index / 3, 0.48, 0]}
        size={[0.043, 0.96, 0.04]} color="#928578" />)}
    </>}</AlongEdge>
    <AlongEdge from={balconyDoor} to={railStart}>{(length) => (
      <Box position={[length / 2, 0.46, 0]} size={[length, 0.92, 0.105]} color={colors.wall} />
    )}</AlongEdge>
    <AlongEdge from={glassEnd} to={bedroomCorner}>{(length) => <>
      <Box position={[length / 2, 1.31, 0]} size={[length, 2.62, 0.18]} color={colors.wall} />
      <Mirror position={[length * 0.53, 0.96, 0.099]} />
      <MirrorPlant position={[length * 0.24, 0, 0.27]} />
    </>}</AlongEdge>
    <GlassSection from={balconyDoor} to={glassCorner} panels={2} includeEnd={false} />
    <GlassSection from={glassCorner} to={glassEnd} panels={2} />
    <AlongEdge from={glassEnd} to={glassCorner}>{() => (
      Array.from({ length: 11 }, (_, index) => <Cylinder key={index}
        position={[0.09 + index * 0.041, 1.22, -0.065 + Math.sin(index * 2) * 0.027]}
        top={0.034} height={2.38} color={index % 2 ? '#e3ccae' : '#f1dfc7'} />)
    )}</AlongEdge>
    <BalconyFurniture />
  </group>
}

function Wardrobe() {
  return <group position={[2.14, 0, -1.45]} rotation={[0, -Math.PI / 2, 0]}>
    <Box position={[-0.196, 1.09, 0]} size={[0.898, 2.18, 0.49]} color={colors.wood} wood />
    <Box position={[0, 2.21, 0.016]} size={[1.29, 0.06, 0.533]} color={colors.wood} wood />
    <Box position={[-0.42, 1.13, 0.27]} size={[0.4, 2.19, 0.05]} color="#cda77f" wood />
    <Box position={[0.02, 1.13, 0.27]} size={[0.42, 2.19, 0.05]} color="#d6b28b" wood />
    <Box position={[-0.22, 1.13, 0.31]} size={[0.024, 0.37, 0.028]} color={colors.darkWood} />
    <Box position={[0.448, 1.09, -0.23]} size={[0.362, 2.18, 0.035]} color="#987757" wood />
    {[0.267, 0.629].map((x) => (
      <Box key={x} position={[x, 1.09, 0.019]} size={[0.032, 2.18, 0.526]} color={colors.wood} wood />
    ))}
    {[0.09, 0.43, 0.76, 1.09, 1.42, 1.76].map((y) => (
      <Box key={y} position={[0.448, y, 0.015]} size={[0.332, 0.044, 0.46]} color="#bc9673" wood />
    ))}
    <Box position={[0.448, 1.977, 0.267]} size={[0.332, 0.404, 0.05]} color="#cda77f" wood />
  </group>
}

function DressingTable() {
  return <group position={[2.36, 0, -0.29]} rotation={[0, -Math.PI / 2, 0]}>
    <Cylinder position={[0, 1.2, 0.016]} top={0.282} height={0.019} color="#af9d89" rotation={[Math.PI / 2, 0, 0]} />
    <mesh position={[0, 1.2, 0.027]}>
      <circleGeometry args={[0.271, 48]} />
      <meshPhysicalMaterial color="#c5d4d7" metalness={0.22} roughness={0.18} clearcoat={0.78} />
    </mesh>
    <Box position={[0, 0.767, 0.17]} size={[0.74, 0.055, 0.34]} color={colors.wood} wood radius={0.014} />
    <Box position={[0, 0.807, 0.025]} size={[0.74, 0.048, 0.045]} color={colors.wood} wood radius={0.009} />
    {[-1, 1].flatMap((side) => [0.074, 0.254].map((depth) => (
      <Cylinder key={side + ':' + depth} position={[0.275 * side, 0.371, depth]} top={0.031} bottom={0.021}
        height={0.752} color={colors.wood} rotation={[depth < 0.15 ? 0.085 : -0.11, 0, side * 0.13]} />
    )))}
    <Cylinder position={[0, 0.215, 0.23]} top={0.179} bottom={0.166} height={0.315} color={colors.fabric} />
    <Ball position={[0, 0.367, 0.23]} scale={[0.177, 0.035, 0.177]} color="#d4c3ad" />
    {[-1, 1].flatMap((side) => [0.14, 0.32].map((z) => <Cylinder key={side + ':' + z}
      position={[0.092 * side, 0.047, z]} top={0.022} bottom={0.017} height={0.094} color={colors.wood} />))}
    <FlowerVase position={[-0.246, 0.797, 0.135]} scale={0.72} />
  </group>
}

function EntryDoor() {
  return <group>
    <Box position={[4.075, 0.47, 1.825]} size={[0.15, 0.94, 0.85]} color={colors.wall} />
    {[0.39, 1.40].map((z) => <Box key={z} position={[4.075, 1.06, z]} size={[0.16, 2.12, 0.075]} color={colors.darkWood} wood />)}
    <Box position={[4.075, 2.12, 0.895]} size={[0.16, 0.075, 1.08]} color={colors.darkWood} wood />
    <Box position={[4.075, 0.006, 0.895]} size={[0.16, 0.012, 0.94]} color="#b19c87" />
    <group position={[4.075, 0, 1.36]} rotation={[0, Math.PI / 2, 0]}>
      <Box position={[0.464, 1.04, 0]} size={[0.928, 2.064, 0.056]} color={colors.door} wood />
      <Box position={[0.78, 1.03, 0.035]} size={[0.16, 0.035, 0.038]} color={colors.frame} />
      <Box position={[0.78, 1.03, -0.035]} size={[0.16, 0.035, 0.038]} color={colors.frame} />
    </group>
  </group>
}

function Toilet() {
  return <group position={[3.89, 0, -0.87]} rotation={[0, -Math.PI / 2, 0]}>
    <Box position={[0, 0.49, 0]} size={[0.39, 0.41, 0.18]} color="#fff7ef" radius={0.039} />
    <Ball position={[0, 0.15, 0.225]} scale={[0.136, 0.165, 0.183]} color="#fff7ef" />
    <Ball position={[0, 0.315, 0.26]} scale={[0.19, 0.125, 0.229]} color="#fff7ef" />
    <Ball position={[0, 0.427, 0.263]} scale={[0.183, 0.023, 0.227]} color="#e4d8c8" />
    <Ball position={[0, 0.446, 0.263]} scale={[0.181, 0.023, 0.224]} color="#fffaf2" />
    <Cylinder position={[0, 0.698, 0]} top={0.031} height={0.011} color="#b0aca3" />
  </group>
}

const tileTones = ['#e4d1b7', '#e6d6bc', '#e6d3b5', '#e0ceb1']

function BathTiles({ position, rotation, width, height, columns, rows }) {
  const tileWidth = width / columns
  const tileHeight = height / rows
  return <group position={position} rotation={rotation}>
    <Box size={[width, height, 0.006]} color="#f7ecda" shadow={false} />
    {Array.from({ length: columns * rows }, (_, index) => (
      <Box key={index} position={[(index % columns + 0.5) * tileWidth - width / 2,
        (Math.floor(index / columns) + 0.5) * tileHeight - height / 2, 0.004]}
        size={[tileWidth - 0.004, tileHeight - 0.004, 0.005]}
        color={tileTones[(index + Math.floor(index / columns) * 2) % tileTones.length]} shadow={false} />
    ))}
  </group>
}

function PumpBottle({ position, color = '#793d32', scale = 1 }) {
  return <group position={position} scale={scale}>
    <Box position={[0, 0.073, 0]} size={[0.072, 0.146, 0.068]} color={color} radius={0.024} />
    <Cylinder position={[0, 0.151, 0]} top={0.015} height={0.033} color="#302b28" />
    <Box position={[0.008, 0.176, 0]} size={[0.034, 0.012, 0.016]} color="#302b28" radius={0.004} />
    <Ball position={[0, 0.087, 0.034]} scale={[0.023, 0.025, 0.004]} color="#f2e2cb" />
  </group>
}

function MirrorCabinet({ open, live }) {
  const reflector = React.useMemo(() => live ? new Reflector(new PlaneGeometry(0.546, 0.668),
    { textureWidth: 384, textureHeight: 512, multisample: 0, clipBias: 0.002, color: 0xe9e0ce }) : null, [live])

  useEffect(() => () => {
    if (reflector) {
      reflector.geometry.dispose()
      reflector.dispose()
    }
  }, [reflector])

  return <group position={[0, 1.57, 0.07]}>
    <Box position={[0, 0, -0.058]} size={[0.59, 0.714, 0.023]} color="#d5c7b5" />
    {[-0.284, 0.284].map((x) => (
      <Box key={x} position={[x, 0, 0]} size={[0.022, 0.714, 0.14]} color="#e8dfcf" />
    ))}
    {[-0.347, -0.117, 0.117, 0.347].map((y) => (
      <Box key={y} position={[0, y, 0]} size={[0.55, 0.019, 0.133]} color="#f8eee0" />
    ))}
    <PumpBottle position={[-0.15, -0.337, -0.002]} color="#a07155" scale={0.72} />
    <Box position={[0.09, -0.28, -0.007]} size={[0.092, 0.11, 0.048]} color="#c0aba2" radius={0.009} />
    <Box position={[-0.085, -0.075, -0.014]} size={[0.13, 0.064, 0.062]} color="#fff7ed" radius={0.009} />
    <Cylinder position={[0.107, 0.187, -0.011]} top={0.027} height={0.121} color="#9aa093" />
    {[-0.227, 0.243].map((y) => <Box key={y} position={[-0.265, y, 0.066]}
      size={[0.032, 0.042, 0.026]} color="#a8a298" />)}
    <group position={[-0.293, 0, 0.083]} rotation={[0, open ? -1.55 : 0, 0]}>
      <Box position={[0.293, 0, 0.009]} size={[0.586, 0.708, 0.025]} color="#eae4da" radius={0.008} />
      {reflector ? <primitive object={reflector} position={[0.293, 0, 0.024]} /> : (
        <Box position={[0.293, 0, 0.026]} size={[0.546, 0.668, 0.006]} color="#c4cdc8" />
      )}
      <Box position={[0.54, -0.303, 0.032]} size={[0.039, 0.013, 0.013]} color="#aba49a" radius={0.004} />
    </group>
  </group>
}

function roundedOutline(path, width, depth, radius) {
  const x = width / 2
  const y = depth / 2
  path.moveTo(-x + radius, -y)
  path.lineTo(x - radius, -y)
  path.quadraticCurveTo(x, -y, x, -y + radius)
  path.lineTo(x, y - radius)
  path.quadraticCurveTo(x, y, x - radius, y)
  path.lineTo(-x + radius, y)
  path.quadraticCurveTo(-x, y, -x, y - radius)
  path.lineTo(-x, -y + radius)
  path.quadraticCurveTo(-x, -y, -x + radius, -y)
  return path
}

const basinRim = roundedOutline(new Shape(), 0.55, 0.38, 0.034)
basinRim.holes.push(roundedOutline(new Path(), 0.469, 0.27, 0.039))

function BathroomVanity({ cabinetOpen, showReflection }) {
  return <group position={[3.994, 0, -0.087]} rotation={[0, -Math.PI / 2, 0]}>
    <Box position={[0, 0.688, 0.194]} size={[0.584, 0.061, 0.395]} color="#f4e7d4" radius={0.009} />
    <Box position={[0, 0.242, 0.182]} size={[0.575, 0.036, 0.362]} color="#e8dbc6" />
    <Box position={[0, 0.448, 0.017]} size={[0.558, 0.422, 0.027]} color="#d6c8b4" />
    {[-0.274, 0.005, 0.274].map((x) => (
      <Box key={x} position={[x, 0.448, 0.183]} size={[0.025, 0.416, 0.366]} color="#ebdec9" />
    ))}
    <Box position={[0, 0.732, 0.193]} size={[0.54, 0.032, 0.36]} color="#fffaf1" radius={0.018} />
    <mesh position={[0, 0.735, 0.193]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <extrudeGeometry args={[basinRim, { depth: 0.112, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 3 }]} />
      <meshStandardMaterial color="#fffaf1" roughness={0.38} />
    </mesh>
    <Cylinder position={[0, 0.752, 0.203]} top={0.026} height={0.008} color="#a49d91" />
    <Box position={[0.082, 0.909, 0.035]} size={[0.051, 0.136, 0.048]} color="#bfbcb4" radius={0.009} />
    <Box position={[0.082, 0.968, 0.089]} size={[0.044, 0.032, 0.134]} color="#cbc8c0" radius={0.009} />
    <Box position={[0.082, 0.991, 0.035]} size={[0.039, 0.012, 0.068]} color="#a6a39b" radius={0.004} />
    <PumpBottle position={[-0.113, 0.845, 0.031]} />
    <FlowerVase position={[-0.221, 0.848, 0.032]} scale={0.57} />
    <MirrorCabinet open={cabinetOpen} live={showReflection} />
  </group>
}

const showerHose = bentTube([[3.09, 0.877, -2.026], [3.23, 0.555, -2.021], [3.42, 0.548, -2.009],
  [3.48, 0.99, -2.009], [3.39, 1.584, -2.02]], 0.008, 24)

function BathroomShower() {
  return <>
    <Box position={[3.233, 0.031, -1.708]} size={[1.437, 0.043, 0.82]} color="#e9ddcb" />
    <Box position={[3.238, 0.057, -1.284]} size={[1.45, 0.087, 0.044]} color="#e3d5bf" />
    <Box position={[3.43, 1.014, -1.282]} size={[1.11, 1.92, 0.016]} color="#c6d6c6" opacity={0.19} shadow={false} />
    {[2.874, 3.991].map((x) => <Box key={x} position={[x, 1.014, -1.282]}
      size={[0.026, 1.93, 0.03]} color="#b5aea4" />)}
    <Box position={[3.44, 1.983, -1.282]} size={[1.14, 0.021, 0.032]} color="#b9b3aa" />
    <Box position={[2.995, 1.016, -1.26]} size={[0.026, 0.104, 0.036]} color="#aaa49a" radius={0.005} />
    <Box position={[3.24, 0.057, -1.81]} size={[0.111, 0.014, 0.111]} color="#9c9384" />
    <Box position={[3.24, 0.067, -1.81]} size={[0.084, 0.006, 0.084]} color="#e4d7bf" />
    <Cylinder position={[3.38, 1.27, -2.075]} top={0.012} height={0.89} color="#b6b0a6" />
    <Cylinder position={[3.38, 1.61, -2.035]} top={0.014} height={0.102} color="#b9b2a6" rotation={[0.62, 0, 0]} />
    <Box position={[3.38, 1.685, -1.986]} size={[0.083, 0.109, 0.034]} color="#c7c1b7" radius={0.018} rotation={[0.46, 0, 0]} />
    <Box position={[3.075, 0.884, -2.072]} size={[0.162, 0.042, 0.086]} color="#b7b2aa" radius={0.007} />
    <mesh geometry={showerHose}><meshStandardMaterial color="#b1aba1" metalness={0.56} roughness={0.34} /></mesh>
    <Box position={[3.79, 0.64, -1.509]} size={[0.325, 0.038, 0.246]} color="#deceb3" />
    <PumpBottle position={[3.76, 0.659, -1.46]} color="#6e3026" scale={0.83} />
    <PumpBottle position={[3.855, 0.659, -1.503]} color="#383e3a" scale={0.72} />
  </>
}

function Bathroom({ cabinetOpen, showReflection }) {
  return <group>
    <BathTiles position={[3.247, 0.004, -0.909]} rotation={[-Math.PI / 2, 0, 0]} width={1.51} height={2.432} columns={3} rows={5} />
    <Box position={[2.43, 1.31, -0.9]} size={[0.115, 2.62, 2.54]} color={colors.wall} />
    <Box position={[4.075, 1.31, -0.92]} size={[0.15, 2.62, 2.55]} color={colors.wall} />
    <Box position={[2.59, 1.31, 0.36]} size={[0.38, 2.62, 0.11]} color={colors.wall} />
    <Box position={[3.82, 1.31, 0.36]} size={[0.52, 2.62, 0.11]} color={colors.wall} />
    <Box position={[3.17, 2.36, 0.36]} size={[0.78, 0.52, 0.11]} color={colors.wall} />
    <BathTiles position={[3.997, 1.309, -0.909]} rotation={[0, -Math.PI / 2, 0]} width={2.428} height={2.614} columns={4} rows={6} />
    <BathTiles position={[2.492, 1.309, -0.909]} rotation={[0, Math.PI / 2, 0]} width={2.428} height={2.614} columns={4} rows={6} />
    <BathTiles position={[3.245, 1.309, -2.121]} width={1.505} height={2.614} columns={3} rows={6} />
    <Box position={[3.17, 0.018, 0.36]} size={[0.78, 0.025, 0.105]} color="#a79c8b" />
    {[2.799, 3.541].map((x) => (
      <Box key={x} position={[x, 1.05, 0.36]} size={[0.038, 2.1, 0.12]} color={colors.darkWood} wood />
    ))}
    <Box position={[3.17, 2.076, 0.36]} size={[0.78, 0.048, 0.12]} color={colors.darkWood} wood />
    <Box position={[3.17, 1.04, 0.36]} size={[0.699, 2.02, 0.053]} color={colors.door} wood />
    {[0.324, 0.396].map((z) => (
      <Box key={z} position={[3.397, 1.01, z]} size={[0.112, 0.03, 0.032]} color={colors.frame} />
    ))}
    <pointLight position={[3.23, 2.48, -0.86]} intensity={12} distance={3.1} color="#ffe7c1" />
    <BathroomShower />
    <BathroomVanity cabinetOpen={cabinetOpen} showReflection={showReflection} />
    <Toilet />
  </group>
}

function Tv() {
  return <group position={[-2.68, 0, 2.225]} rotation={[0, Math.PI, 0]}>
    <Box position={[0, 0.25, 0.177]} size={[1.76, 0.055, 0.35]} color={colors.wood} wood radius={0.012} />
    <Box position={[0, 0.487, 0.177]} size={[1.76, 0.058, 0.35]} color={colors.wood} wood radius={0.012} />
    <Box position={[0, 0.368, 0.026]} size={[1.69, 0.197, 0.044]} color={colors.darkWood} wood />
    {[-0.848, -0.281, 0.281, 0.848].map((x) => (
      <Box key={x} position={[x, 0.368, 0.179]} size={[0.041, 0.196, 0.338]} color={colors.wood} wood />
    ))}
    {[-0.61, 0.61].flatMap((x) => [0.072, 0.274].map((z) => (
      <Cylinder key={x + ':' + z} position={[x, 0.119, z]} rotation={[0, 0, -x * 0.23]}
        top={0.024} bottom={0.017} height={0.237} color={colors.darkWood} />
    )))}
    <Box position={[0.05, 0.292, 0.23]} size={[0.15, 0.019, 0.083]} color={colors.frame} radius={0.004} />
    <Box position={[0, 0.886, 0.044]} size={[1.01, 0.578, 0.046]} color="#4a3e3b" radius={0.011} />
    <Box position={[0, 0.886, 0.07]} size={[0.971, 0.539, 0.008]} color="#655260" />
    <Butterfly position={[0.03, 0.886, 0.076]} scale={0.36} rotation={[0, 0, 0.21]} />
    <FlowerVase position={[0.64, 0.516, 0.17]} scale={0.77} />
  </group>
}

const tileGrid = Array.from({ length: 13 * 7 }, (_, index) => [
  -4 + (index % 13 + 0.5) * 8.07 / 13,
  (Math.floor(index / 13) + 0.5) * 4.48 / 7 - 2.24,
  ['#e7daca', '#e5d7c8', '#eadccc', '#e9dbcd'][index % 4],
])

function Room({ cabinetOpen, showReflection }) {
  return <>
    <ambientLight intensity={1.24} color="#fff4e7" />
    <hemisphereLight args={['#f4f3ff', '#b5977a', 1.02]} />
    <directionalLight position={[-5, 9, 5]} intensity={2.3} color="#fff4e6" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8}
      shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={0.027} />
    <directionalLight position={[2, 4, -5]} intensity={0.59} color="#fff2e0" />
    <ContactShadows position={[-0.6, -0.223, 0]} scale={16} blur={3.2} opacity={0.35} far={1.1} resolution={512} frames={1} />
    <Box position={[0.025, -0.122, 0]} size={[8.1, 0.2, 4.55]} color={colors.stone} />
    {tileGrid.map(([x, z, color]) => <Box key={x + ':' + z} position={[x, -0.014, z]} size={[0.616, 0.026, 0.634]} color={color} shadow={false} />)}
    <Box position={[0.027, 1.31, -2.235]} size={[8.1, 2.62, 0.22]} color={colors.wall} />
    <Box position={[0.023, 0.053, -2.104]} size={[8.1, 0.106, 0.04]} color="#d9c4af" />
    <Box position={[3.03, 0.27, 2.225]} size={[2.06, 0.54, 0.105]} color={colors.wall} />
    <mesh position={[0.027, 1.31, 2.225]} rotation={[0, Math.PI, 0]} receiveShadow>
      <planeGeometry args={[8.1, 2.62]} />
      <meshStandardMaterial color={colors.wall} roughness={0.88} />
    </mesh>
    {[-1, 1].map((side) => (
      <WallArt key={side} x={-2.18 + side * 0.29} y={1.72}>
        <group position={[-side * 0.242, -0.025, 0.039]} scale={0.96}>
          <ButterflyWing side={side} />
        </group>
      </WallArt>
    ))}
    <WallArt x={-0.05} y={1.59} width={0.4} small />
    <WallArt x={0.4} y={1.59} width={0.4} small />
    <Bed /><BedsideTable /><Sofa /><SofaFloorLamp /><Wardrobe /><DressingTable /><Dining /><Kitchen />
    <Bathroom cabinetOpen={cabinetOpen} showReflection={showReflection} />
    <EntryDoor /><Balcony /><Tv />
  </>
}

const angles = [
  { position: [5.9, 8.4, 12.3], target: [-0.69, 0.53, 0.02] },
  { position: [-0.25, 2.75, 5.0], target: [-1.62, 0.85, -1.23] },
  { position: [0.05, 3.3, -2.06], target: [1.52, 0.96, 1.38] },
  { position: [-4.25, 2.5, 3.65], target: [-4.91, 0.57, 0.58] },
  { position: [3.01, 6.4, 1.33], target: [3.21, 0.79, 0.16] },
  { position: [-0.85, 1.72, 1.35], target: [2.12, 1.23, -0.14] },
  { position: [2.59, 1.53, 0.213], target: [3.69, 1.20, -0.61], interior: true },
]

const hotspots = [
  { position: new Vector3(-2.27, 1.37, -0.42), label: 'Xem giường và sofa' },
  { position: new Vector3(0.52, 1.05, 1.31), label: 'Xem bếp và bàn ăn' },
  { position: new Vector3(-4.87, 1.13, 0.45), label: 'Xem ban công' },
  { position: new Vector3(4.12, 1.33, 0.63), label: 'Xem lối vào và phòng vệ sinh' },
]

function HotspotPositions({ buttons }) {
  const projected = useRef(new Vector3())
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld()
    hotspots.forEach(({ position }, index) => {
      const button = buttons.current[index]
      if (!button) return
      const { x, y, z } = projected.current.copy(position).project(camera)
      const left = (x + 1) * size.width / 2
      const top = (1 - y) * size.height / 2
      const visible = z > -1 && z < 1 && left > 14 && left < size.width - 14 && top > 14 && top < size.height - 14
      button.style.visibility = visible ? 'visible' : 'hidden'
      if (visible) button.style.transform = `translate(${left - 12}px, ${top - 12}px)`
    })
  })
  return null
}

function CameraRig({ view, revision }) {
  const controls = useRef(null)
  const destination = useRef(null)
  const initialized = useRef(false)
  const { camera, size, invalidate } = useThree()

  useEffect(() => {
    const angle = angles[view]
    const target = new Vector3(...angle.target)
    const position = new Vector3(...angle.position)
    const aspect = size.width / Math.max(size.height, 1)
    let distance = 1
    if (!angle.interior) {
      distance = view === 0
        ? 0.82 * Math.max(1, 1.46 / Math.max(aspect, 0.65))
        : Math.max(1, 1.09 / Math.max(aspect, 0.65))
    }
    camera.fov = angle.interior ? Math.min(94, 63 + Math.max(0, 1.5 - aspect) * 35) : 42
    camera.updateProjectionMatrix()
    position.sub(target).multiplyScalar(distance).add(target)
    if (!initialized.current && controls.current) {
      camera.position.copy(position)
      controls.current.target.copy(target)
      controls.current.update()
      initialized.current = true
    } else {
      destination.current = { target, position }
    }
    invalidate()
  }, [camera, invalidate, revision, size.height, size.width, view])

  useFrame((_, delta) => {
    if (!destination.current || !controls.current) return
    const { position, target } = destination.current
    const step = 1 - Math.exp(-delta * 8)
    camera.position.lerp(position, step)
    controls.current.target.lerp(target, step)
    if (camera.position.distanceToSquared(position) + controls.current.target.distanceToSquared(target) < 0.00001) {
      camera.position.copy(position)
      controls.current.target.copy(target)
      destination.current = null
    }
    controls.current.update()
    if (destination.current) invalidate()
  })

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.13}
    minDistance={angles[view].interior ? 0.45 : 1.5} maxDistance={38} minPolarAngle={0.095} maxPolarAngle={Math.PI / 2 - 0.035}
    onStart={() => { destination.current = null }} />
}

function ViewerFallback() {
  return <div className="webgl-fallback">Trình duyệt chưa mở được mô hình 3D. Bạn vẫn có thể xem ảnh và mặt bằng trong mục Tư liệu phòng.</div>
}

class ViewerBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <ViewerFallback /> : this.props.children
  }
}

export default function RoomViewer({ view, revision, onView, cabinetOpen }) {
  const buttons = useRef([])
  return <ViewerBoundary>
    <Canvas frameloop="demand" shadows dpr={[1, 1.6]} camera={{ fov: 42, position: angles[0].position, near: 0.08, far: 75 }}
      gl={{ antialias: true, alpha: true }} fallback={<ViewerFallback />}>
      <Room cabinetOpen={cabinetOpen} showReflection={Boolean(angles[view].interior)} />
      <CameraRig view={view} revision={revision} />
      {view === 0 && <HotspotPositions buttons={buttons} />}
    </Canvas>
    {view === 0 && hotspots.map(({ label }, index) => (
      <button key={label} ref={(element) => { buttons.current[index] = element }} type="button"
        className="hotspot" title={label} aria-label={label} onClick={() => onView(index + 1)}>+</button>
    ))}
  </ViewerBoundary>
}
