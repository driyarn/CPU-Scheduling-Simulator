// Draws the Gantt chart from the segment list produced by an algorithm.
(function (S) {
  S.formatTime = function (value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  };

  S.processColor = function (id) {
    // Spread hues widely so neighbouring process numbers look different.
    const hue = (Number(id.slice(1)) * 137) % 360;
    return 'hsl(' + hue + ', 70%, 80%)';
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  S.renderGantt = function (container, segments) {
    container.replaceChildren();
    const total = segments[segments.length - 1].end;
    const pixelsPerMs = 900 / total;

    segments.forEach(function (s, index) {
      const duration = S.round(s.end - s.start);
      const label = s.id || 'Idle';
      const range = S.formatTime(s.start) + '–' + S.formatTime(s.end) + ' ms';

      const segment = element('div', 'segment');
      // A minimum width keeps very short segments readable.
      segment.style.width = Math.max(62, duration * pixelsPerMs) + 'px';
      segment.title = label + ': ' + range;

      const block = element('div', s.id ? 'block' : 'block idle', label);
      block.append(element('small', null, S.formatTime(duration) + ' ms'));
      if (s.id) block.style.background = S.processColor(s.id);

      const markers = element('div', 'markers');
      markers.append(element('span', null, S.formatTime(s.start)));
      if (index === segments.length - 1) markers.append(element('span', 'end', S.formatTime(s.end)));

      segment.append(block, markers);
      container.append(segment);
    });
  };
})(globalThis.Scheduler);
