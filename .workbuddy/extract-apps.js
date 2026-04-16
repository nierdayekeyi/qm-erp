
const links = document.querySelectorAll('a');
const apps = [];
links.forEach(link => {
  const text = link.textContent?.trim();
  const href = link.href;
  if (text && (text.includes('乔麦') || text.includes('销售') || text.includes('含山') || text.includes('百圣奴'))) {
    apps.push({ text, href });
  }
});
return JSON.stringify(apps, null, 2);
