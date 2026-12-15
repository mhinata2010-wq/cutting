/* Adobe Fonts kit supplied by the user. Keep text visible while it loads. */
(function (d) {
  var config = {
    kitId: 'roa3ocb',
    scriptTimeout: 3000,
    async: true
  };
  var h = d.documentElement;
  var tk = d.createElement('script');
  var loaded = false;
  var timer;
  function inactive() {
    clearTimeout(timer);
    h.classList.remove('wf-loading');
    if (!h.classList.contains('wf-active')) h.classList.add('wf-inactive');
  }
  h.classList.add('wf-loading');
  timer = setTimeout(inactive, config.scriptTimeout);
  tk.src = 'https://use.typekit.net/' + config.kitId + '.js';
  tk.async = true;
  tk.onload = tk.onreadystatechange = function () {
    var state = this.readyState;
    if (loaded || (state && state !== 'complete' && state !== 'loaded')) return;
    loaded = true;
    clearTimeout(timer);
    try {
      window.Typekit.load(config);
    } catch (_) {
      inactive();
    }
  };
  tk.onerror = inactive;
  var firstScript = d.getElementsByTagName('script')[0];
  firstScript.parentNode.insertBefore(tk, firstScript);
})(document);
