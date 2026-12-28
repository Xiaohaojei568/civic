import { renderIcon } from "../../icons/lit";
import { toRaw } from "@vue/reactivity";
import { CsdnElement, define, html, nothing } from "../../utils/CsdnElement";
import { genFileId } from "../../utils/uploadId";
import styles from "./Upload.css?inline";

export { genFileId };
export type UploadStatus = "ready" | "uploading" | "success" | "fail";
export interface UploadRawFile extends File {
  uid: number;
  isDirectory?: boolean;
}
export interface UploadFile {
  uid: number;
  name: string;
  status: UploadStatus;
  raw?: UploadRawFile;
  size?: number;
  percentage?: number;
  response?: unknown;
  url?: string;
}
export type UploadUserFile = Omit<UploadFile, "status" | "uid" | "raw"> & {
  status?: UploadStatus;
  uid?: number;
  raw?: File;
};
export type UploadFiles = UploadFile[];
export type UploadProgressEvent = { percent: number; loaded?: number; total?: number };
export interface UploadRequestOptions {
  file: UploadRawFile;
  action: string;
  method: string;
  filename: string;
  headers: HeadersInit;
  data: Record<string, any>;
  withCredentials: boolean;
  onProgress(event: UploadProgressEvent): void;
  onSuccess(response: unknown): void;
  onError(error: unknown): void;
  signal: AbortSignal;
}
export type UploadRequestHandler = (options: UploadRequestOptions) =>
  Promise<unknown> | { abort(): void } | void;
type HookResult<T> = T | Promise<T>;
type Target = File | { uid?: number; raw?: File };

export type UploadHooks = Required<Pick<Upload,
  "beforeUpload" | "beforeRemove" | "onChange" | "onPreview" | "onExceed" |
  "onRemove" | "onProgress" | "onSuccess" | "onError">>;
export type UploadData = Record<string, unknown>;
export type UploadListType = "text" | "picture" | "picture-card";
export interface UploadProps extends Partial<UploadHooks> {
  fileList?: UploadUserFile[];
  action?: string;
  method?: string;
  name?: string;
  accept?: string;
  headers?: HeadersInit;
  data?: HookResult<UploadData> | ((file: UploadRawFile) => HookResult<UploadData>);
  withCredentials?: boolean;
  httpRequest?: UploadRequestHandler;
  multiple?: boolean;
  directory?: boolean;
  drag?: boolean;
  disabled?: boolean;
  autoUpload?: boolean;
  showFileList?: boolean;
  limit?: number;
  listType?: UploadListType;
  crossorigin?: "" | "anonymous" | "use-credentials";
}

function rawFile(file: File, uid: number): UploadRawFile {
  // 重新添加同一对象时不能覆盖正在上传的文件标识。
  if (("uid" in file && file.uid !== uid) || !Object.isExtensible(file))
    file = new File([file], file.name, { type: file.type, lastModified: file.lastModified });
  return Object.assign(file, { uid });
}

class Upload extends CsdnElement {
  protected styles = this.css(styles);
  headers: HeadersInit = {};
  onPreview?: (file: UploadFile) => void;
  onRemove?: (file: UploadFile, files: UploadFiles) => void;
  onChange?: (file: UploadFile, files: UploadFiles) => void;
  onExceed?: (files: File[], existing: UploadFiles) => void;
  onProgress?: (event: UploadProgressEvent, file: UploadFile, files: UploadFiles) => void;
  onSuccess?: (response: any, file: UploadFile, files: UploadFiles) => void;
  onError?: (error: Error, file: UploadFile, files: UploadFiles) => void;
  beforeUpload?: (file: UploadRawFile) => HookResult<void | boolean | Blob | null>;
  beforeRemove?: (file: UploadFile, files: UploadFiles) => HookResult<void | boolean>;
  httpRequest?: UploadRequestHandler;

  private entries: UploadFiles = [];
  private urls = new Map<UploadFile, string>();
  private requests = new Map<UploadFile, AbortController>();
  private removing = new Set<UploadFile>();
  private externalIds = new WeakMap<UploadUserFile, number>();
  private dropGeneration = 0;

  get fileList(): UploadFiles { return [...this.entries]; }
  set fileList(value: (UploadUserFile | File)[]) {
    const incoming = Array.isArray(value) ? value : [];
    const ids = new Set<number>();
    const next: UploadFiles = [];
    for (const entry of incoming) {
      const item = toRaw(entry);
      const local = item instanceof File;
      if (!item || typeof item.name !== "string") continue;
      const raw = local ? item : item.raw;
      let uid = (local ? (raw as UploadRawFile).uid : item.uid) ?? this.externalIds.get(item);
      const same = uid != null ? this.entries.find(entry => entry.uid === uid) :
        raw && this.entries.find(entry => entry.raw === raw);
      if (same && !ids.has(same.uid) && (!raw || raw === same.raw)) {
        // 父层回写新数组时保留请求与文件之间的关联。
        if (!local && item !== same) {
          const { raw: _raw, uid: _uid, ...info } = item;
          Object.assign(same, info);
        }
        ids.add(same.uid);
        next.push(same);
        continue;
      }
      if (uid == null || ids.has(uid)) uid = genFileId();
      ids.add(uid);
      this.externalIds.set(item, uid);
      next.push({
        ...(local ? {} : item),
        name: item.name, uid, size: item.size ?? raw?.size,
        raw: raw && rawFile(raw, uid),
        percentage: local ? 0 : item.percentage,
        status: local ? "ready" : item.status ?? "success",
      });
    }
    this.replace(next);
  }
  get files(): File[] { return this.entries.flatMap(entry => entry.raw ? [entry.raw] : []); }
  set files(files: File[]) { this.fileList = files; }
  get value() { return this.files; }
  set value(files: File[]) { this.files = files; }

  protected changed(key: string) {
    if (key === "file-list" || key === "files" || key === "value" || key === "model-value")
      this.fileList = this.read(key, []);
    if (key === "list-type") this.preparePreviews();
  }
  connectedCallback() {
    this.preparePreviews();
    super.connectedCallback();
  }
  disconnectedCallback() {
    this.dropGeneration++;
    this.abort();
    for (const file of this.urls.keys()) this.releaseURL(file);
    super.disconnectedCallback();
  }
  private preparePreviews() {
    if (!this.isConnected || !this.str("list-type").startsWith("picture") || !URL.createObjectURL) return;
    for (const file of this.entries) {
      if (!file.raw || file.url) continue;
      try {
        file.url = URL.createObjectURL(file.raw);
        this.urls.set(file, file.url);
      } catch (error) {
        this.onError?.(error as Error, file, this.fileList);
      }
    }
  }
  private releaseURL(file: UploadFile) {
    const url = this.urls.get(file);
    if (!url) return;
    URL.revokeObjectURL(url);
    if (file.url === url) delete file.url;
    this.urls.delete(file);
  }
  private replace(next: UploadFiles) {
    const previous = this.entries;
    this.entries = next;
    for (const file of previous) {
      if (next.includes(file)) continue;
      this.cancelTransfer(file);
      this.releaseURL(file);
    }
    this.preparePreviews();
    this.refresh();
  }
  private notify(listChanged = false) {
    this.refresh();
    this.emit("update:file-list", this.fileList);
    if (listChanged) {
      const files = this.files;
      this.emit("update:modelValue", files);
      this.emit("input", files);
      this.emit("change", files);
    }
  }
  private find(target: Target) {
    return this.entries.find(file => target instanceof File ? target === file.raw :
      target.uid != null ? file.uid === target.uid : !!target.raw && file.raw === target.raw);
  }
  handleStart(file: File) { this.add([file], false); }
  async handleRemove(target: Target) {
    const file = this.find(target);
    if (!file || this.disabled || this.removing.has(file)) return;
    this.removing.add(file);
    try {
      if (this.beforeRemove && await this.beforeRemove(file, this.fileList) === false) return;
    } catch { return; }
    finally { this.removing.delete(file); }
    if (!this.entries.includes(file) || this.disabled) return;
    this.replace(this.entries.filter(entry => entry !== file));
    this.notify(true);
    this.onRemove?.(file, this.fileList);
    this.emit("remove", file);
  }
  private add(files: FileList | File[] | null, fromPicker = true) {
    if (!files || this.disabled) return;
    const accepts = this.str("accept").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    const list = Array.from(files).filter(f => !accepts.length || accepts.some(a =>
      a.startsWith(".") ? f.name.toLowerCase().endsWith(a)
        : a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : f.type === a));
    const limit = this.num("limit", Infinity);
    if (limit > 0 && this.entries.length + list.length > limit) {
      this.onExceed?.(list, this.fileList);
      this.emit("exceed", list);
      return;
    }
    if (list.length !== files.length) this.emit("error", this.t("upload.invalidType", "不支持的文件格式"));
    if (!list.length) return;
    const incoming = this.has("multiple") || this.has("directory") ? list : list.slice(0, 1);
    const start = this.entries.length;
    this.fileList = [...this.entries, ...incoming];
    const added = this.entries.slice(start);
    this.notify(true);
    for (const file of added) {
      if (this.entries.includes(file)) this.onChange?.(file, this.fileList);
      if (fromPicker && this.str("auto-upload") !== "false" && (this.str("action") || this.httpRequest))
        void this.upload(file);
    }
  }
  private async drop(transfer: DataTransfer | null) {
    if (!transfer || this.disabled) return;
    const queue = this.has("directory") ? Array.from(transfer.items ?? [])
      .map(item => item.webkitGetAsEntry?.()).filter((item): item is FileSystemEntry => !!item) : [];
    if (!queue.length) return this.add(transfer.files);
    const generation = this.dropGeneration;
    const files: File[] = [];
    // 目录读取可能分批返回。清空或卸载后放弃仍在读取的整个批次。
    for (const entry of queue) {
      if (generation !== this.dropGeneration) return;
      try {
        if (entry.isFile) {
          files.push(await new Promise<File>((resolve, reject) =>
            (entry as FileSystemFileEntry).file(resolve, reject)));
        } else if (entry.isDirectory) {
          const reader = (entry as FileSystemDirectoryEntry).createReader();
          while (generation === this.dropGeneration) {
            const page = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
            if (!page.length) break;
            queue.push(...page);
          }
        }
      } catch {
        // 某个条目在拖入后已不可读时，继续处理其余文件。
      }
    }
    if (generation === this.dropGeneration) this.add(files);
  }
  private send(options: UploadRequestOptions) {
    const data = new FormData();
    for (const [name, value] of Object.entries(options.data)) {
      if (Array.isArray(value)) {
        if (value[0] instanceof Blob && value.length === 2 && typeof value[1] === "string")
          data.append(name, value[0], value[1]);
        else for (const field of value) data.append(name, field);
      } else data.append(name, value);
    }
    data.append(options.filename, options.file);
    const xhr = new XMLHttpRequest();
    xhr.open(options.method, options.action, true);
    xhr.withCredentials = options.withCredentials;
    new Headers(options.headers).forEach((value, key) => xhr.setRequestHeader(key, value));
    xhr.upload.onprogress = event => options.onProgress(Object.assign(event, {
      percent: event.total ? event.loaded / event.total * 100 : 0,
    }));
    const fail = () => options.onError(Object.assign(new Error(xhr.statusText || this.t("upload.error", "上传失败")),
      { status: xhr.status, method: options.method, url: options.action }));
    xhr.onerror = xhr.ontimeout = fail;
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return fail();
      let body: unknown = xhr.responseText;
      try { body = JSON.parse(xhr.responseText); } catch { /* 允许纯文本响应。 */ }
      options.onSuccess(body);
    };
    xhr.send(data);
    return xhr;
  }

  private request(file: UploadFile, payload: UploadRawFile, data: Record<string, any>, signal: AbortSignal) {
    return new Promise<unknown>((resolve, reject) => {
      let settled = false;
      let handle: ReturnType<UploadRequestHandler>;
      const finish = (fn: (value: unknown) => void) => (value: unknown) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener("abort", abort);
        fn(value);
      };
      const abort = () => {
        finish(resolve)(undefined);
        if (handle && "abort" in handle) handle.abort();
      };
      const options: UploadRequestOptions = {
        file: payload, signal, action: this.str("action"), method: this.str("method", "POST"),
        headers: this.headers, data, filename: this.str("name", "file"),
        withCredentials: this.has("with-credentials"),
        onSuccess: finish(resolve), onError: finish(reject),
        onProgress: event => {
          if (settled || signal.aborted || !Number.isFinite(event?.percent)) return;
          file.percentage = Math.min(100, Math.max(0, Math.round(event.percent)));
          this.notify();
          this.onProgress?.(event, file, this.fileList);
          this.emit("progress", { file, percent: event.percent });
        },
      };
      try {
        handle = this.httpRequest ? this.httpRequest(options) : this.send(options);
        if (handle && "then" in handle) Promise.resolve(handle).then(options.onSuccess, options.onError);
        if (signal.aborted) abort();
        else if (!settled) signal.addEventListener("abort", abort, { once: true });
      } catch (error) { options.onError(error); }
    });
  }
  private async transfer(file: UploadFile, raw: UploadRawFile, signal: AbortSignal) {
    let payload: UploadRawFile;
    let data: Record<string, any>;
    try {
      const check = this.beforeUpload?.(raw);
      // 每个文件独立保存同步钩子设置的字段，避免并发选择时后一次覆盖前一次。
      const source = this.data;
      const fields = typeof source === "function" || !source || "then" in source ? source : { ...source };
      const prepared = await check;
      if (signal.aborted) return;
      if (prepared === false) return this.handleRemove(file);
      const transformed = prepared instanceof File ? prepared :
        prepared instanceof Blob ? new File([prepared], raw.name, { type: prepared.type || raw.type }) : raw;
      payload = rawFile(transformed, file.uid);
      data = (typeof fields === "function" ? await (fields as Function)(payload) : await fields) ?? {};
    } catch {
      if (!signal.aborted) return this.handleRemove(file);
      return;
    }
    if (signal.aborted) return;
    file.status = "uploading";
    this.notify();
    if (signal.aborted) return;
    let response: unknown;
    try {
      response = await this.request(file, payload, data, signal);
    } catch (cause) {
      if (signal.aborted) return;
      const error = cause instanceof Error ? cause : new Error(String(cause));
      this.requests.delete(file);
      file.status = "fail";
      this.replace(this.entries.filter(item => item !== file));
      this.notify(true);
      this.emit("error", { file, error });
      this.onError?.(error, file, this.fileList);
      this.onChange?.(file, this.fileList);
      return;
    }
    if (signal.aborted) return;
    this.requests.delete(file);
    file.status = "success";
    file.response = response;
    file.percentage = 100;
    this.notify();
    this.emit("success", { file, response });
    this.onSuccess?.(response, file, this.fileList);
    this.onChange?.(file, this.fileList);
    this.refresh();
  }
  private async upload(file: UploadFile) {
    if (!file.raw || file.status !== "ready" || !this.entries.includes(file) || this.requests.has(file)) return;
    const controller = new AbortController();
    this.requests.set(file, controller);
    const { signal } = controller;
    // 即使异步钩子一直未返回，取消也应让 submit 结束。
    const stopped = new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), { once: true }));
    try {
      await Promise.race([this.transfer(file, file.raw, signal), stopped]);
    } finally {
      if (this.requests.get(file) === controller) this.requests.delete(file);
    }
  }
  async submit() {
    if (this.disabled || (!this.str("action") && !this.httpRequest)) return;
    await Promise.all(this.entries.map(file => this.upload(file)));
  }
  private cancelTransfer(file: UploadFile) {
    const controller = this.requests.get(file);
    if (!controller) return;
    this.requests.delete(file);
    file.status = "ready";
    file.percentage = 0;
    controller.abort();
  }
  abort(target?: Target) {
    const selected = target ? this.find(target) : undefined;
    const pending = [...this.requests.keys()].filter(file => !target || file === selected);
    for (const file of pending) this.cancelTransfer(file);
    if (pending.length) this.notify();
  }
  clearFiles(states?: UploadStatus[]) {
    if (!states || states.includes("ready")) this.dropGeneration++;
    const kept = this.entries.filter(file => states && !states.includes(file.status));
    this.replace(kept);
    this.notify(true);
  }

  private preview(file: UploadFile) {
    this.onPreview?.(file);
    this.emit("preview", file);
  }
  private status(file: UploadFile) {
    if (file.status === "success") return this.t("upload.success", "已上传");
    if (file.status === "fail") return this.t("upload.error", "上传失败");
    if (file.status === "uploading")
      return file.percentage ? file.percentage + "%" : this.t("upload.uploading", "上传中");
    return file.size == null ? "" : Math.ceil(file.size / 1024) + " KB";
  }
  protected view() {
    const drag = this.has("drag");
    const separate = !!this.querySelector(':scope > [slot="trigger"]');
    return html`<input
        type="file"
        hidden
        ?disabled=${this.disabled}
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
      <button type="button"
        class=${drag ? "drop" : "btn primary"}
        ?disabled=${this.disabled}
        @click=${() => this.shadowRoot?.querySelector("input")?.click()}
        @dragover=${(e: DragEvent) => {
          e.preventDefault();
          if (drag && !this.disabled) (e.currentTarget as HTMLElement).classList.add("over");
        }}
        @dragleave=${(e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove("over")}
        @drop=${(e: DragEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).classList.remove("over");
          if (drag) {
            e.stopPropagation();
            void this.drop(e.dataTransfer);
          }
        }}
      >
        <slot name="trigger" @slotchange=${() => this.refresh()}>
          ${renderIcon("upload", drag ? "32" : "16")}
          ${separate ? nothing : html`<slot>${drag ? this.t("upload.drop", "将文件拖到这里，或点击选择文件") :
            this.t("upload.select", "选择文件")}</slot>`}
        </slot>
      </button>
      ${separate ? html`<slot></slot>` : nothing}
      <slot name="tip"></slot>
      <ul ?hidden=${this.str("show-file-list") === "false"}>
        ${this.entries.map((file, index) =>
          html`<li data-status=${file.status} tabindex=${this.disabled ? nothing : "0"} aria-disabled=${this.disabled}
            @keydown=${(e: KeyboardEvent) => {
              if (this.disabled || e.target !== e.currentTarget) return;
              if (e.key === "Delete") void this.handleRemove(file);
              if (e.key === "Enter") this.preview(file);
            }}>
            <slot name=${index ? "file-" + index : "file"}>${this.scopedSlot("file", { file, index }, html`
              ${this.str("list-type").startsWith("picture") && file.url ? html`<img width="48" height="48" src=${file.url}
                crossorigin=${this.str("crossorigin") || nothing} alt="" @click=${() => this.preview(file)} />` : nothing}
              <span title=${this.t("upload.preview", "预览")} @click=${() => this.preview(file)}>${file.name}
                ${file.status === "uploading" ? html`<progress max="100" value=${file.percentage ?? 0}
                  aria-label=${file.name}></progress>` : nothing}
              </span>
              <small>${this.status(file)}</small>
              <button type="button" ?disabled=${this.disabled} aria-label=${this.t("upload.delete", "移除文件")}
                @click=${() => this.handleRemove(file)}>${renderIcon("close")}</button>`)}
            </slot>
          </li>`)}
      </ul>`;
  }
}
define("upload", Upload, "files file-list drag action accept limit auto-upload list-type show-file-list directory method with-credentials crossorigin");

declare global {
  interface HTMLElementTagNameMap {
    "csdn-upload": Upload;
  }
}
