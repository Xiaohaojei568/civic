import { renderIcon } from "../../icons/lit";
import { CvElement, define, html } from "../../utils/CvElement";
class Upload extends CvElement {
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
        this.requests.get(file)?.abort();
        this.statuses.delete(file);
      }
    this.files = [...files];
    this.value = this.fileList;
  }
  private add(files: FileList | null) {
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
    const next = this.has("multiple") ? [...this.files, ...list] : list.slice(0, 1);
    if (next.length > this.num("limit", Infinity)) {
      this.emit("exceed", list);
      return;
    }
    if (list.length !== files.length) this.emit("error", "不支持的文件格式");
    if (!list.length) return;
    this.fileList = next;
    this.commit(this.fileList);
    if (this.has("auto-upload") && this.str("action")) this.submit();
  }
  async submit() {
    const url = this.str("action");
    if (this.disabled || !url) return;
    await Promise.all(
      this.files.map(async (file) => {
        if (this.requests.has(file) || this.statuses.get(file) === "已上传") return;
        const data = new FormData();
        data.append(this.str("name", "file"), file);
        const request = new AbortController();
        this.requests.set(file, request);
        this.statuses.set(file, "上传中");
        this.refresh();
        try {
          const response = await fetch(url, { method: "POST", body: data, signal: request.signal });
          if (!response.ok) throw Error(response.statusText);
          this.statuses.set(file, "已上传");
          this.emit("success", { file, response });
        } catch (error) {
          if (!request.signal.aborted) {
            this.statuses.set(file, "上传失败");
            this.emit("error", { file, error });
          }
        } finally {
          this.requests.delete(file);
          this.refresh();
        }
      }),
    );
  }
  abort() {
    this.requests.forEach((c, file) => {
      c.abort();
      this.statuses.delete(file);
    });
    this.refresh();
  }
  clearFiles() {
    this.abort();
    this.files = [];
    this.statuses.clear();
    this.value = [];
    this.emit("update:modelValue", []);
  }
  disconnectedCallback() {
    this.abort();
    super.disconnectedCallback();
  }
  protected view() {
    const drag = this.has("drag");
    return html`<input
        type="file"
        hidden
        accept=${this.str("accept")}
        ?multiple=${this.has("multiple")}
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
        ${renderIcon("upload", drag ? "32" : "16")}<slot
          >${drag ? "将文件拖到这里，或点击选择文件" : "选择文件"}</slot
        >
      </button>
      <slot name="tip"></slot>
      <ul>
        ${this.files.map(
          (f) =>
            html`<li>
              <span>${f.name}</span
              ><small>${this.statuses.get(f) ?? Math.ceil(f.size / 1024) + " KB"}</small
              ><button
                ?disabled=${this.disabled}
                aria-label="移除文件"
                @click=${() => {
                  this.requests.get(f)?.abort();
                  this.files = this.files.filter((x) => x !== f);
                  this.statuses.delete(f);
                  this.commit(this.fileList);
                  this.emit("remove", f);
                }}
              >
                ${renderIcon("close")}
              </button>
            </li>`,
        )}
      </ul>`;
  }
}
define("upload", Upload, "drag action accept limit auto-upload");

declare global {
  interface HTMLElementTagNameMap {
    "cv-upload": Upload;
  }
}
