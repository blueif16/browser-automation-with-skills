export function generateFingerprintScript(fingerprint) { # 生成浏览器指纹注入脚本
  return `
    // 覆盖 Navigator 属性
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined
    });

    Object.defineProperty(navigator, 'languages', {
      get: () => ${JSON.stringify(fingerprint.languages)}
    });

    Object.defineProperty(navigator, 'platform', {
      get: () => '${fingerprint.platform}'
    });

    // 覆盖 Screen 属性
    Object.defineProperty(screen, 'width', {
      get: () => ${fingerprint.screen.width}
    });

    Object.defineProperty(screen, 'height', {
      get: () => ${fingerprint.screen.height}
    });

    Object.defineProperty(screen, 'availWidth', {
      get: () => ${fingerprint.screen.availWidth}
    });

    Object.defineProperty(screen, 'availHeight', {
      get: () => ${fingerprint.screen.availHeight}
    });

    // 时区覆盖
    Date.prototype.getTimezoneOffset = function() {
      return ${fingerprint.timezoneOffset};
    };

    // WebGL 覆盖
    const getParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function(parameter) {
      if (parameter === 37445) {
        return '${fingerprint.webgl.vendor}';
      }
      if (parameter === 37446) {
        return '${fingerprint.webgl.renderer}';
      }
      return getParameter.call(this, parameter);
    };

    console.log('Fingerprint injected successfully');
  `;
}
