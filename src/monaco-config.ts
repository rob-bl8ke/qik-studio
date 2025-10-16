// Monaco Editor Worker Configuration
(window as any).MonacoEnvironment = {
  getWorkerUrl: function (workerId: string, label: string) {
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
      self.MonacoEnvironment = {
        baseUrl: 'assets/monaco-editor/'
      };
      importScripts('assets/monaco-editor/min/vs/base/worker/workerMain.js');
    `)}`;
  }
};
