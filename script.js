(() => {
  const body = document.body;
  const layout = document.querySelector('.layout');
  const grid = document.querySelector('#project-grid');
  const avatar = document.querySelector('.avatar');
  const blog = document.querySelector('.intro-blog');
  const impact = document.querySelector('.intro-impact');
  const status = document.querySelector('.intro-status');
  let resetTimer;

  function returnToGrid() {
    if (!grid.classList.contains('floating')) return;
    grid.classList.remove('floating');
    grid.classList.add('returning');
    clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => grid.classList.remove('returning'), 760);
  }

  grid.addEventListener('click', event => {
    const card = event.target.closest('.project');
    if (!card) return;
    event.preventDefault();
    if (grid.classList.contains('floating')) returnToGrid();
    else grid.classList.add('floating');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') returnToGrid();
  });
  document.addEventListener('click', event => {
    if (grid.classList.contains('floating') && !event.target.closest('.project')) returnToGrid();
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    body.classList.remove('intro-pending');
    return;
  }

  const wait = duration => new Promise(resolve => window.setTimeout(resolve, duration));
  const rectOf = element => element.getBoundingClientRect();
  const sourceRects = new Map();
  const placeAt = (element, x, y, width, rotation = {}) => {
    const rect = sourceRects.get(element) || rectOf(element);
    const scale = width / Math.max(rect.width, 1);
    const dx = x - (rect.left + rect.width / 2);
    const dy = y - (rect.top + rect.height / 2);
    return `translate3d(${dx}px,${dy}px,0) scale(${scale}) rotateX(${rotation.x || 0}deg) rotateY(${rotation.y || 0}deg) rotateZ(${rotation.z || 0}deg)`;
  };
  const animate = (element, keyframes, options) => element.animate(keyframes, { fill: 'both', ...options });
  const cardLayers = [
    { element: document.querySelector('.featured'), width: 100, x: 0, y: 37, z: 2, delay: 0, rotation: { x: 20, y: -15, z: -2 } },
    { element: blog, width: 102, x: 0, y: 14, z: 3, delay: 100, rotation: { x: 20, y: -15, z: 1 } },
    { element: document.querySelector('.music'), width: 100, x: 0, y: -9, z: 4, delay: 200, rotation: { x: 20, y: -15, z: -1 } },
    { element: document.querySelector('.diorama'), width: 49, x: -25, y: -31, z: 5, delay: 300, rotation: { x: 20, y: -15, z: -8 } },
    { element: document.querySelector('.whichai'), width: 49, x: 25, y: -31, z: 6, delay: 400, rotation: { x: 20, y: -15, z: 8 } }
  ];

  async function playIntro() {
    body.classList.add('intro-active');
    body.classList.remove('intro-pending');
    await new Promise(requestAnimationFrame);
    for (const element of [...document.querySelectorAll('.project, .music, .avatar, .intro-blog')]) sourceRects.set(element, rectOf(element));

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight * .49;
    const stackPose = layer => placeAt(layer.element, centerX + layer.x, centerY + layer.y, layer.width, layer.rotation);
    const stackAnimations = cardLayers.map(layer => {
      const pose = stackPose(layer);
      layer.element.style.transformOrigin = 'center center';
      layer.element.style.willChange = 'transform, opacity';
      layer.element.style.zIndex = String(layer.z);
      layer.element.style.transform = `${pose} translateY(-28px)`;
      layer.element.style.opacity = '0';
      return animate(layer.element, [
        { transform: `${pose} translateY(-28px)`, opacity: 0 },
        { transform: `${pose} translateY(5px)`, opacity: 1, offset: .72 },
        { transform: pose, opacity: 1 }
      ], { duration: 200, delay: layer.delay, easing: 'cubic-bezier(.22,.82,.25,1.16)' });
    });

    const avatarRect = sourceRects.get(avatar);
    const avatarTarget = { x: avatarRect.left + avatarRect.width / 2, y: avatarRect.top + avatarRect.height / 2, width: avatarRect.width };
    const penguinStart = placeAt(avatar, -48, centerY - 90, avatarRect.width * .58, { z: -90 });
    const penguinMiddle = placeAt(avatar, centerX * .22, centerY - 95, avatarRect.width * .58, { z: 165 });
    const penguinStack = placeAt(avatar, centerX, centerY - 6, avatarRect.width * .58, { z: 270 });
    avatar.style.transformOrigin = 'center center';
    avatar.style.willChange = 'transform, opacity';
    avatar.style.zIndex = '90';
    avatar.style.transform = penguinStart;
    avatar.style.opacity = '0';

    await Promise.all(stackAnimations.map(animation => animation.finished.catch(() => undefined)));
    await wait(Math.max(0, 1300 - 600));

    const flight = animate(avatar, [
      { transform: penguinStart, opacity: 0 },
      { transform: penguinMiddle, opacity: 1, offset: .48 },
      { transform: penguinStack, opacity: 1 }
    ], { duration: 500, easing: 'cubic-bezier(.18,.72,.2,1)' });
    await flight.finished.catch(() => undefined);

    const burst = animate(impact, [
      { transform: 'translate(-50%,-50%) scale(0) rotate(-25deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.3) rotate(10deg)', opacity: 1, offset: .55 },
      { transform: 'translate(-50%,-50%) scale(0) rotate(30deg)', opacity: 0 }
    ], { duration: 200, easing: 'cubic-bezier(.2,.7,.2,1)' });
    await burst.finished.catch(() => undefined);

    body.classList.add('intro-explosion');
    const explode = cardLayers.map((layer, index) => {
      const pose = stackPose(layer);
      layer.element.getAnimations().forEach(animation => animation.cancel());
      const angle = index % 2 ? 17 : -17;
      return animate(layer.element, [
        { transform: pose, opacity: 1 },
        { transform: `translate3d(${index % 2 ? 19 : -19}px,-14px,0) scale(1.09) rotateZ(${angle}deg)`, opacity: 1, offset: .57 },
        { transform: `translate3d(${index % 2 ? -8 : 8}px,5px,0) scale(.96) rotateZ(${-angle / 2}deg)`, opacity: 1, offset: .78 },
        { transform: 'none', opacity: 1 }
      ], { duration: 1300, easing: 'cubic-bezier(.18,.78,.2,1.08)' });
    });

    const avatarLanding = placeAt(avatar, avatarTarget.x, avatarTarget.y, avatarTarget.width);
    const bounce = animate(avatar, [
      { transform: penguinStack, opacity: 1 },
      { transform: placeAt(avatar, centerX - 44, centerY - 110, avatarTarget.width * .48, { z: 485 }), opacity: 1, offset: .36 },
      { transform: placeAt(avatar, avatarTarget.x - 13, avatarTarget.y - 18, avatarTarget.width * 1.12, { z: 355 }), opacity: 1, offset: .76 },
      { transform: avatarLanding, opacity: 1 }
    ], { duration: 1300, easing: 'cubic-bezier(.18,.78,.2,1.08)' });

    await wait(600);
    body.classList.remove('intro-active');
    await Promise.all([...explode, bounce].map(animation => animation.finished.catch(() => undefined)));

    for (const layer of cardLayers) {
      layer.element.getAnimations().forEach(animation => animation.cancel());
      layer.element.style.transform = '';
      layer.element.style.opacity = '';
      layer.element.style.zIndex = '';
      layer.element.style.willChange = '';
    }
    avatar.getAnimations().forEach(animation => animation.cancel());
    avatar.style.transform = '';
    avatar.style.opacity = '';
    avatar.style.zIndex = '';
    avatar.style.willChange = '';
    blog.remove();
    impact.style.display = 'none';
    status.style.display = 'none';
    body.classList.remove('intro-explosion');
    body.classList.add('vinyl-landed');
  }

  playIntro();
})();


