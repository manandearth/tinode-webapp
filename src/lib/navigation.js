// Utility class for hash navigation.

// Parse hash as in http://www.example.com/path#hash as if it were
// path and arguments.
export default class HashNavigation {
  static parseUrlHash(hash) {
    // Split path from args, path -> parts[0], args->path[1]
    const parts = hash.split('?', 2);
    const params = {};
    let path = [];
    if (parts[0]) {
      path = parts[0].replace('#', '').split('/');
    }
    if (parts[1]) {
      parts[1].split('&').forEach(function(part) {
        const item = part.split('=');
        if (item[0]) {
          params[decodeURIComponent(item[0])] = decodeURIComponent(item[1]);
        }
      });
    }
    return {path: path, params: params};
  }

  static navigateTo(url, navigate, replace = false) {

    if (!url || url?.length === 0) {
      return;
    }
    const subroute = window.location.pathname.split('/')[3];
    if (subroute !== 'messages') {
      return;
    }
    if (url) {
      const hash = url.startsWith('#') ? url : `#${url}`;
      navigate({hash: hash}, {replace: replace});
    }
  }

  static composeUrlHash(path, params) {
    const cleanPath = (path || [])
      .filter(Boolean)
      .map(part => part.replace(/^[#/]+/, '')); // remove all leading # and / characters

    const args = [];
    for (const key in params) {
      if (params.hasOwnProperty(key)) {
        args.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
      }
    }

    // Return '' if no path and no query params
    if (cleanPath.length === 0 && args.length === 0) {
      return '';
    }

    let url = '#/' + cleanPath.join('/');
    if (args.length > 0) {
      url += '?' + args.join('&');
    }

    return url;
  }

  static addUrlParam(hash, key, value) {
    const parsed = this.parseUrlHash(hash);
    parsed.params[key] = value;
    return this.composeUrlHash(parsed.path, parsed.params);
  }

  static removeUrlParam(hash, key) {
    const parsed = this.parseUrlHash(hash);
    delete parsed.params[key];
    return this.composeUrlHash(parsed.path, parsed.params);
  }

  static setUrlSidePanel(hash, sidepanel) {
    const parsed = this.parseUrlHash(hash);
    if (parsed) {
      parsed.path[0] = sidepanel;
      return this.composeUrlHash(parsed.path, parsed.params);
    } else {
      return null;
    }

  }

  static setUrlInfoPanel(hash, infopanel) {
    const parsed = this.parseUrlHash(hash);
    if (infopanel) {
      parsed.params.info = infopanel;
    } else {
      delete parsed.params.info;
    }
    return this.composeUrlHash(parsed.path, parsed.params);
  }

  static setUrlTopic(hash, topic) {
    const parsed = this.parseUrlHash(hash);
    parsed.path[1] = topic;
    // Close InfoView on topic change.
    delete parsed.params.info;
    return this.composeUrlHash(parsed.path, parsed.params);
  }
}
