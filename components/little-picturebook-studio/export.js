/* A standalone blank editor or a single editable album, with no external assets. */
(() => {
  'use strict';
  const escapes = { '<': '\\u003c', '>': '\\u003e', '&': '\\u0026', '\u2028': '\\u2028', '\u2029': '\\u2029' };
  const encode = value => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, c => escapes[c]);

  async function load(path) {
    const response = await fetch(new URL(path, document.baseURI), {
      mode: 'same-origin', credentials: 'same-origin', cache: 'no-cache'
    });
    if (!response.ok) throw new Error('无法读取绘本素材 ' + path);
    const text = await response.text();
    if (!text.trim() || (path !== 'index.html' && /^\s*<(?:!doctype|html)\b/i.test(text))) {
      throw new Error('绘本文件不完整 ' + path);
    }
    return text;
  }

  function inline(doc, tag, id, code, type) {
    const node = doc.createElement(tag);
    if (id) node.id = id;
    if (type) node.type = type;
    node.textContent = code;
    return node;
  }

  async function makeHTML(book) {
    const archived = document.getElementById('bookShell');
    // Never serialize the active workspace. Its panels, shelf and previous book
    // must not accidentally end up in an exported copy.
    const pristine = archived ? JSON.parse(archived.textContent) : await load('index.html');
    const doc = new DOMParser().parseFromString(pristine, 'text/html');
    const data = doc.querySelector('script#bookData[type="application/json"]');
    if (!data || !doc.getElementById('app')) throw new Error('无法加载绘本模板');
    doc.querySelectorAll('base, script:not([src]):not(#bookData)').forEach(n => n.remove());
    const linked = [...doc.querySelectorAll('link[rel="stylesheet"],script[src]')];
    const resources = [];
    for (const node of linked) {
      const path = node.getAttribute(node.tagName === 'LINK' ? 'href' : 'src');
      // Only standalone, local application files belong in this book.
      if (!/^(?:\.\/|\/)?[\w.-]+\.(?:css|js)(?:\?[^#]*)?$/i.test(path)) {
        node.remove();
      } else {
        resources.push({node,path});
      }
    }
    if (!resources.some(r => /(?:^|\/)export\.js(?:\?|$)/.test(r.path))) {
      throw new Error('无法找到绘本保存工具');
    }
    data.textContent = 'null';
    const shell = inline(doc, 'script', 'bookShell', encode(doc.documentElement.outerHTML), 'application/json');
    // An exported file contains the original shell and its exact script order.
    // Reuse that code on subsequent downloads, even without a network connection.
    const sources = await Promise.all(resources.map(({path},i) => archived ?
      document.querySelector('[data-book-code="' + i + '"]')?.textContent : load(path)));
    if (sources.some(s => !s)) throw new Error('缺少离线绘本文件');
    resources.forEach(({node},i) => {
      const css = node.tagName === 'LINK';
      let code = sources[i];
      if (!archived) {
        // Escape raw text end tags, even in JS string literals or comments.
        code = code.replace(/<\/(script|style)\b/gi, '<\\/$1');
      }
      const embedded = inline(doc, css ? 'style' : 'script', '', code);
      embedded.setAttribute('data-book-code', String(i));
      node.replaceWith(embedded);
    });
    data.before(shell);
    // Keep only the texture collections used in this edition.
    if(book?.artwork){
      const ids=new Set(book.pages.flatMap(p=>[...(p.scenes||[]),...p.layers.map(l=>l.origin)]).filter(Boolean));
      const artwork=Object.fromEntries(Array.from(ids,n=>[n,book.artwork[n]]));
      book={...book,artwork:ids.size?artwork:undefined};
    }
    data.textContent = encode(book);
    doc.title = book ? String(book.title || '我的绘本') + ' · 儿童绘本集' : '儿童绘本集';
    return '<!doctype html>\n' + doc.documentElement.outerHTML;
  }

  window.downloadBook = async (book = null) => {
    const html = await makeHTML(book);
    const url = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}));
    const a = document.createElement('a');
    const safe = String(book?.title || '').replace(/[\\/:*?"<>|\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/^\.+|\.+$/g,'').trim();
    a.download = (Array.from(safe).slice(0,60).join('') || (book ? '我的绘本' : '儿童绘本集')) + '.html';
    a.href = url;
    document.body.appendChild(a);
    try { a.click(); }
    finally { a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  };
})();
