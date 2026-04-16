
const arrows = document.querySelectorAll('.node-content-wrapper .arrow, .node-content-wrapper .tree-arrow, .node-content-wrapper [class*=arrow], .node-content-wrapper [class*=expand], .node-content-wrapper [class*=toggle]');
JSON.stringify([...arrows].slice(0,10).map((a,i) => ({idx:i, tag:a.tagName, cls:a.className, parentText: a.closest('.node-content-wrapper')?.querySelector('.name-text')?.textContent?.trim()})));
