document.querySelectorAll('.neon-navigation').forEach(navigation => {
  const tabList = navigation.querySelector('[role="tablist"]');
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(navigation.querySelectorAll('[role="tabpanel"]'));

  // タブと対応パネルを同時に更新し、選択中のタブだけをTabキーの移動先にする。
  function selectTab(selectedTab) {
    navigation.dataset.tone = selectedTab.dataset.tone;
    tabs.forEach(tab => {
      const isSelected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    panels.forEach(panel => {
      panel.hidden = panel.id !== selectedTab.getAttribute('aria-controls');
    });
  }

  tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab)));

  // 左右キーでは両端を循環し、HomeとEndでは先頭・末尾に移動する。
  tabList.addEventListener('keydown', event => {
    const currentIndex = tabs.indexOf(event.target);
    if (currentIndex === -1) return;

    const nextIndexByKey = {
      ArrowLeft: (currentIndex + tabs.length - 1) % tabs.length,
      ArrowRight: (currentIndex + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(nextIndexByKey, event.key)) return;

    event.preventDefault();
    const nextTab = tabs[nextIndexByKey[event.key]];
    selectTab(nextTab);
    nextTab.focus();
  });
});
