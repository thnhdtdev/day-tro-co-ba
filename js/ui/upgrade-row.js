// Một dòng nâng cấp trong bảng (dùng chung cho bảng phòng và bảng nâng cấp chung):
//   [hình cấp kế tiếp] Tên dòng ●●○ · đang có: … · lên cấp: tên, tác dụng, giá hợp lý  [nút giá]
(function () {
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  DTC.UpgradeRow = {
    // line: dòng nâng cấp (data/upgrades.js), lv: cấp hiện tại, onUp: bấm lên cấp, extra: { lover, stop }
    make(line, lv, onUp, extra = {}) {
      const cur = lv > 0 ? line.levels[lv - 1] : null, nx = line.levels[lv] || null;
      const row = el('div', 'up-row' + (nx ? '' : ' max'));
      const pic = el('div', 'up-pic');
      pic.appendChild(DTC.UI.pixelImage(DTC.Art.icon(line.id, nx ? lv + 1 : lv), 0.55));
      row.appendChild(pic);

      const mid = el('div', 'rp-mid');
      const title = el('div', 'rp-name', line.name + ' ');
      const pips = el('span', 'pips');
      line.levels.forEach((_, i) => pips.appendChild(el('span', i < lv ? 'pip on' : 'pip', '')));
      title.appendChild(pips);
      mid.appendChild(title);
      mid.appendChild(el('div', 'rp-note', cur ? 'Đang có: ' + cur.name + (cur.monthly ? ' (' + U.moneyShort(cur.price) + '/tháng)' : '') : 'Chưa có'));
      if (nx) {
        const info = [nx.effect];
        if (nx.rentAdd) info.push('giá hợp lý +' + U.moneyShort(nx.rentAdd));
        if (extra.lover) info.push(extra.lover + ' thích!');
        mid.appendChild(el('div', 'rp-note next', (lv ? 'Lên cấp ' + (lv + 1) + ': ' : 'Cấp 1: ') + nx.name + ' — ' + info.join(' · ')));
      } else mid.appendChild(el('div', 'rp-note next', 'Đã tối đa — ' + cur.effect));
      row.appendChild(mid);

      const side = el('div', 'me-right');
      if (nx) {
        const b = el('button', 'big-btn small', (lv ? 'Lên ' : 'Mua ') + U.moneyShort(nx.price) + (nx.monthly ? '/th' : ''));
        b.type = 'button';
        b.disabled = DTC.state.money < nx.price;
        b.addEventListener('click', onUp);
        side.appendChild(b);
      } else side.appendChild(el('span', 'me-amt', '✓ Tối đa'));
      if (extra.stop) {
        const s = el('button', 'big-btn small alt', 'Ngưng');
        s.type = 'button';
        s.addEventListener('click', extra.stop);
        side.appendChild(s);
      }
      row.appendChild(side);
      return row;
    },
  };
})();
