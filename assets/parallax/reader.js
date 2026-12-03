(() => {
  const reading = document.querySelector('#reading');
  if (!reading) return;

  const toc = document.querySelector('#toc');
  const list = document.querySelector('#toc-list');
  const headings = [...reading.querySelectorAll('h2, h3')];
  const narrow = matchMedia('(max-width:760px)');

  if (headings.length) {
    const links = headings.map((heading, i) => {
      if (!heading.id) {
        let id = 'heading-' + i;
        while (document.getElementById(id)) id += '-section';
        heading.id = id;
      }
      const li = document.createElement('li');
      const link = document.createElement('a');
      li.className = 'toc-' + heading.tagName.toLowerCase();
      link.href = '#' + encodeURIComponent(heading.id);
      link.textContent = heading.textContent;
      link.addEventListener('click', () => { if (narrow.matches) toc.open = false; });
      li.append(link);
      list.append(li);
      return link;
    });
    toc.hidden = false;
    toc.open = !narrow.matches;
    narrow.addEventListener('change', () => { toc.open = !narrow.matches; });
    let scheduled = false;
    let active = -1;
    function update() {
      scheduled = false;
      const edge = document.querySelector('.bar').getBoundingClientRect().bottom + 30;
      let current = -1;
      for (let i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= edge) current = i;
      }
      if (current === active) return;
      if (active >= 0) links[active].removeAttribute('aria-current');
      if (current >= 0) links[current].setAttribute('aria-current', 'location');
      active = current;
    }
    const queue = () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
  }

  const diagrams = [...reading.querySelectorAll('pre > code.language-mermaid, .language-mermaid pre code')];
  if (diagrams.length) {
    const library = document.createElement('script');
    library.src = reading.dataset.mermaid;
    library.addEventListener('load', async () => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: {
          primaryColor: '#eee3cf', primaryTextColor: '#252822', primaryBorderColor: '#968165',
          lineColor: '#635e52', secondaryColor: '#e3e7d9', tertiaryColor: '#f4f1e9',
          fontFamily: 'system-ui, sans-serif'
        }
      });
      for (const [i, code] of diagrams.entries()) {
        const pre = code.closest('pre');
        try {
          const result = await mermaid.render('book-diagram-' + i, code.textContent);
          const figure = document.createElement('figure');
          figure.className = 'mermaid';
          figure.innerHTML = result.svg;
          pre.replaceWith(figure);
        } catch {
          // Keep the author's source readable if a diagram uses newer Mermaid syntax.
          document.getElementById('dbook-diagram-' + i)?.remove();
        }
      }
    });
    document.head.append(library);
  }
})();
