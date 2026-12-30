(() => {
  const leaves = document.createElement('div');
  leaves.className = 'leaf-field';
  leaves.setAttribute('aria-hidden', 'true');
  const colors = ['#c492a5', '#9e8dc6', '#8ab9a8', '#d8a17e', '#aa8baa'];

  for (let index = 0; index < 17; index++) {
    const leaf = document.createElement('span');
    leaf.className = 'leaf';
    leaf.style.cssText = [
      `--x:${2 + Math.random() * 96}%`,
      `--size:${Math.ceil(5 + Math.random() * 10)}px`,
      `--leaf-color:${colors[index % colors.length]}`,
      `--duration:${14 + Math.random() * 11}s`,
      `--delay:${-Math.random() * 25}s`,
      `--drift:${110 * (Math.random() - .5)}px`,
      '--alpha:.61',
    ].join(';');
    leaves.append(leaf);
  }
  document.body.prepend(leaves);
})();
