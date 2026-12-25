import { renderIcon } from "../../icons/lit";
import { CvElement, define, html, nothing } from "../../utils/CvElement";
type RequestOptions = {
  file: File; action: string; method: string; filename: string;
  headers: HeadersInit; data: Record<string, any>; withCredentials: boolean;
  onProgress(event: { percent: number }): void;
  onSuccess(response: unknown): void;
  onError(error: unknown): void;
  signal: AbortSignal;
};
type HookResult<T> = T | Promise<T>;
class Upload extends CvElement {
  headers: HeadersInit = {};
  onPreview?: (file: File) => void;
  onRemove?: (file: File, files: File[]) => void;
  onChange?: (file: File, files: File[]) => void;
  onExceed?: (files: File[], existing: File[]) => void;
  onProgress?: (event: { percent: number }, file: File, files: File[]) => void;
  onSuccess?: (response: unknown, file: File, files: File[]) => void;
  onError?: (error: unknown, file: File, files: File[]) => void;
  beforeUpload?: (file: File) => HookResult<void | boolean | Blob>;
  beforeRemove?: (file: File, files: File[]) => HookResult<void | boolean>;
  httpRequest?: (options: RequestOptions) => unknown;
  private urls = new Map<File, string>();
  private previewURL(file: File) {
    if (!this.urls.has(file)) this.urls.set(file, URL.createObjectURL(file));
    return this.urls.get(file);
  }
  private releaseURL(file: File) {
    const url = this.urls.get(file);
    if (url) URL.revokeObjectURL(url);
    this.urls.delete(file);
  }
  protected styles = this.css(
    `:host{display:block;min-width:230px}.drop{width:100%;min-height:120px;border:1px dashed var(--line);border-radius:var(--cv-radius-panel);padding:22px;color:var(--muted);background:var(--cv-fill-color-light);display:grid;place-items:center;align-content:center;gap:10px}.drop svg{color:var(--accent)}.drop:hover,.drop.over{border-color:var(--accent);background:var(--soft)}li{display:flex;align-items:center;gap:10px;margin-top:8px}ul{padding:0;margin:0}li span{flex:1;overflow-wrap:anywhere}`,
  );
  private files: File[] = [];
  private statuses = new Map<File, string>();
  private requests = new Map<File, AbortController>();
  get fileList() {
    return [...this.files];
  }
  set fileList(files: File[]) {
    for (const file of this.files)
      if (!files.includes(file)) {
        this.releaseURL(file);
        this.requests.get(file)?.abort();
        this.statuses.delete(file);
      }
    this.files = [...files];
    this.value = this.fileList;
  }
  handleStart(file: File) { this.add([file]); }
  async handleRemove(file: File | { raw: File }) {
    const raw = "raw" in file ? file.raw : file;
    if (!this.files.includes(raw) || this.disabled) return;
    if (this.beforeRemove) {
      try {
        if (await this.beforeRemove(raw, this.fileList) === false || !this.files.includes(raw)) return;
      } catch { return; }
    }
    this.fileList = this.files.filter(item => item !== raw);
    this.commit(this.fileList);
    this.onRemove?.(raw, this.fileList);
    this.emit("remove", raw);
  }
  private add(files: FileList | File[] | null) {
    if (!files || this.disabled) return;
    const accepts = this.str("accept")
      .toLowerCase()
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const list = Array.from(files).filter(
      (f) =>
        !accepts.length ||
        accepts.some((a) =>
          a.startsWith(".")
            ? f.name.toLowerCase().endsWith(a)
            : a.endsWith("/*")
              ? f.type.startsWith(a.slice(0, -1))
              : f.type === a,
        ),
    );
    const next = this.has("multiple") || this.has("directory") ? [...this.files, ...list] : list.slice(0, 1);
    if (next.length > this.num("limit", Infinity)) {
      this.onExceed?.(list, this.fileList);
      this.emit("exceed", list);
      return;
    }
    if (list.length !== files.length) this.emit("error", "不支持的文件格式");
    if (!list.length) return;
    this.fileList = next;
    for (const file of list) if (next.includes(file)) this.onChange?.(file, this.fileList);
    this.commit(this.fileList);
    if (this.has("auto-upload") && (this.str("action") || this.httpRequest)) void this.submit();
  }
  private send(options: RequestOptions) {
    const data = new FormData();
    for (const [name, value] of Object.entries(options.data)) {
      if (Array.isArray(value) && value[0] instanceof Blob) data.append(name, value[0], value[1]);
      else data.append(name, value);
    }
    data.append(options.filename, options.file);
    const xhr = new XMLHttpRequest();
    xhr.open(options.method, options.action, true);
    xhr.withCredentials = options.withCredentials;
    new Headers(options.headers).forEach((value, key) => xhr.setRequestHeader(key, value));
    xhr.upload.onprogress = event => options.onProgress({ percent: event.total ? event.loaded / event.total * 100 : 0 });
    xhr.onerror = () => options.onError(new Error(xhr.statusText || "上传失败"));
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return xhr.onerror?.(new ProgressEvent("error"));
      let body: unknown = xhr.responseText;
      try { body = JSON.parse(xhr.responseText); } catch { /* 返回内容为纯文本。 */ }
      options.onSuccess(body);
    };
    xhr.send(data);
    return xhr;
  }
  private async upload(file: File) {
    if (this.requests.has(file) || this.statuses.get(file) === "已上传") return;
    const controller = new AbortController();
    const { signal } = controller;
    this.requests.set(file, controller);
    try {
      const prepared = await this.beforeUpload?.(file);
      if (signal.aborted || prepared === false) return;
      const payload = prepared instanceof Blob ? new File([prepared], file.name, { type: prepared.type }) : file;
      const extra = typeof this.data === "function" ? await (this.data as Function)(file) : await this.data;
      if (signal.aborted) return;
      this.statuses.set(file, "上传中");
      this.refresh();
      const response = await new Promise((resolve, reject) => {
        const options: RequestOptions = {
          file: payload, signal, action: this.str("action"), method: this.str("method", "POST"),
          headers: this.headers, data: extra ?? {}, filename: this.str("name", "file"),
          withCredentials: this.has("with-credentials"),
          onSuccess: resolve, onError: reject,
          onProgress: event => {
            if (signal.aborted || this.requests.get(file) !== controller) return;
            this.statuses.set(file, Math.floor(event.percent) + "%");
            this.onProgress?.(event, file, this.fileList);
            this.emit("progress", { file, ...event });
            this.refresh();
          },
        };
        const result = this.httpRequest ? this.httpRequest(options) : this.send(options);
        const abort = () => {
          (result as { abort?(): void })?.abort?.();
          resolve(undefined);
        };
        if (signal.aborted) abort();
        else signal.addEventListener("abort", abort, { once: true });
        if (result && typeof (result as Promise<unknown>).then === "function")
          Promise.resolve(result).then(resolve, reject);
      });
      if (signal.aborted) return;
      this.statuses.set(file, "已上传");
      this.emit("success", { file, response });
      this.onSuccess?.(response, file, this.fileList);
      this.onChange?.(file, this.fileList);
    } catch (error) {
      if (signal.aborted) return;
      this.statuses.set(file, "上传失败");
      this.emit("error", { file, error });
      this.onError?.(error, file, this.fileList);
      this.onChange?.(file, this.fileList);
    } finally {
      if (this.requests.get(file) === controller) this.requests.delete(file);
      this.refresh();
    }
  }
  async submit() {
    if (this.disabled || (!this.str("action") && !this.httpRequest)) return;
    await Promise.all(this.files.map(file => this.upload(file)));
  }
  abort(target?: File | { raw: File }) {
    const raw = target && "raw" in target ? target.raw : target;
    for (const [file, controller] of this.requests) {
      if (raw && raw !== file) continue;
      this.requests.delete(file);
      controller.abort();
      this.statuses.delete(file);
    }
    this.refresh();
  }
  clearFiles(states?: ("ready" | "uploading" | "success" | "fail")[]) {
    this.fileList = this.files.filter(file => {
      const state = this.statuses.get(file);
      return states && !states.includes(state === "已上传" ? "success" : state === "上传失败" ? "fail" :
        this.requests.has(file) ? "uploading" : "ready");
    });
    this.emit("update:modelValue", this.fileList);
  }
  disconnectedCallback() {
    this.abort();
    for (const file of this.urls.keys()) this.releaseURL(file);
    super.disconnectedCallback();
  }
  protected view() {
    const drag = this.has("drag");
    return html`<input
        type="file"
        hidden
        accept=${this.str("accept")}
        ?webkitdirectory=${this.has("directory")}
        ?multiple=${this.has("multiple") || this.has("directory")}
        @change=${(e: Event) => {
          e.stopPropagation();
          const el = e.target as HTMLInputElement;
          this.add(el.files);
          el.value = "";
        }}
      />
      <button
        class=${drag ? "drop" : "btn primary"}
        ?disabled=${this.disabled}
        @click=${() => this.shadowRoot?.querySelector("input")?.click()}
        @dragover=${(e: DragEvent) => {
          e.preventDefault();
          if (drag) (e.currentTarget as HTMLElement).classList.add("over");
        }}
        @dragleave=${(e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove("over")}
        @drop=${(e: DragEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).classList.remove("over");
          if (drag) this.add(e.dataTransfer?.files ?? null);
        }}
      >
        <slot name="trigger">${renderIcon("upload", drag ? "32" : "16")}<slot
          >${drag ? "将文件拖到这里，或点击选择文件" : "选择文件"}</slot
        ></slot>
      </button>
      <slot name="tip"></slot>
      <ul ?hidden=${this.str("show-file-list") === "false"}>
        ${this.files.map(
          (f, index) =>
            html`<li><slot name=${index ? "file-" + index : "file"}>
              ${this.str("list-type").startsWith("picture") && f.type?.startsWith("image/") ? html`<img width="48" height="48" src=${this.previewURL(f)} crossorigin=${this.str("crossorigin") || nothing} alt="" />` : ""}
              <span @click=${() => { this.onPreview?.(f); this.emit("preview", f); }}>${f.name}</span
              ><small>${this.statuses.get(f) ?? Math.ceil(f.size / 1024) + " KB"}</small
              ><button
                ?disabled=${this.disabled}
                aria-label="移除文件"
                @click=${() => this.handleRemove(f)}
              >
                ${renderIcon("close")}
              </button>
            </slot></li>`,
        )}
      </ul>`;
  }
}
define("upload", Upload, "drag action accept limit auto-upload list-type show-file-list directory method with-credentials crossorigin");

declare global {
  interface HTMLElementTagNameMap {
    "cv-upload": Upload;
  }
}
