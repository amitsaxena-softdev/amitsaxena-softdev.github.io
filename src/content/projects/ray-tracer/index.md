---
# Facts and numbers on this page come from the repository's README at the commit below.
title: Ray Tracer
summary: >-
  A multithreaded CPU ray tracer in plain Java that renders spheres, planes and triangle meshes
  with Phong lighting, shadows, mirror reflections and anti-aliasing.
description: >-
  A CPU ray tracer in plain Java. A bounding volume hierarchy renders its 4,968-triangle bunny
  about 26 times faster than testing every triangle.
# Position in the project list on the home page.
order: 4
period: 2023, reworked 2026
stack:
  - Java
  - Gradle
  - JUnit
  - GitHub Actions
repo: https://github.com/amitsaxena-softdev/Ray-Tracer
commit: 5527ad93ec670736a0bed48c4aa3b6b8e6d4482a
how: >-
  For every pixel, the camera sends several rays into the scene; each ray finds the nearest
  object it hits, and that object's shader computes the colour, sending shadow rays towards the
  lights and reflected rays off mirrors. A bounding volume hierarchy, a tree of boxes around the
  triangles, lets a ray skip every triangle inside a box it misses, so finding the nearest hit
  takes roughly log n box tests instead of n triangle tests.
limits:
  - Each triangle has a single normal (flat shading); smooth shading would interpolate vertex normals.
  - The BVH splits each node along the longest axis of its box; the surface area heuristic would make traversal faster.
  - Lights are points, so shadows are hard, and there is no refraction for glass.
  - Scenes are defined in code, not loaded from files.
  - It renders on the CPU only.
learned: >-
  Passing the course's tests did not prove that the BVH worked. Comparing it with brute force on
  random rays did, and found the bug.
figures:
  - type: image
    src: ./showcase.png
    alt: A bunny mesh, a chrome sphere and two glossy spheres on a polished chequerboard floor
    caption: >-
      The showcase scene at 1600 × 900 pixels with 16 rays per pixel, rendered in 5.4 s on an
      Apple M1.
    credit:
      text: The bunny is the Stanford Bunny from the Stanford 3D Scanning Repository.
      url: https://graphics.stanford.edu/data/3Dscanrep/
  - type: compare
    before:
      src: ./bvh-before.png
      alt: The classic scene with the course version of the BVH, a garbled bunny and black tiles
      label: Course version
    after:
      src: ./bvh-after.png
      alt: The classic scene rendered correctly with the fixed BVH
      label: Fixed
    control: Divider between the course version and the fixed version
    caption: >-
      The classic scene at 640 × 480 pixels, rendered with the BVH from the course version (left
      of the divider) and with the fixed BVH (right). The course version never built a tree and
      could return the wrong triangle or none, which garbled the bunny and crashed parts of the
      render.
  - type: bars
    heading:
      label: Bunny triangles stored in
      value: Render time
    unit: s
    rows:
      - label: A plain list
        value: 14.7
      - label: A BVH
        value: 0.56
    caption: >-
      Render time of the classic scene, with its 4,968-triangle bunny, at 640 × 480 pixels with
      4 rays per pixel: median of three runs on an Apple M1 with 8 threads. The BVH is about 26
      times faster, and both images are identical, pixel for pixel.
---

The project started in 2023 as the ray tracer assignment of the _Programmierung 2_ course at
Saarland University. The course provided a framework: vector maths, the camera, the rendering
loop, triangle intersection, bounding boxes and the interfaces. The assignment was to implement
spheres, planes, the chequerboard and Phong shaders, the OBJ loader and the BVH.

In 2026 I turned the assignment into a standalone project:

- **Fixed the BVH.** A randomised comparison against brute force showed that my course version
  passed the course's tests but never built a tree, and could return the wrong triangle or none
  at all.
- **Fixed intersection edge cases,** each with a test: rays with a `-0.0` direction component
  missed every bounding box, triangles ignored the maximum ray distance, rays starting inside a
  sphere missed it, and Phong-shaded surfaces shadowed themselves.
- **Made the OBJ loader read real-world files:** faces with texture and normal indices, negative
  indices, polygons, and error messages that name the line.
- **Added** mirror reflections, stratified anti-aliasing, parallel rendering on all CPU cores
  with the same image for any number of threads, and a command-line app.
- **Set up the engineering around it:** a Gradle build, my own suite of more than 120 JUnit tests
  in place of the course's, and CI on JDK 17, 21 and 25.
