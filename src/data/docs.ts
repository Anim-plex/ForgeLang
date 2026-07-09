import { DocArticle } from "../types";

export const DOCS: DocArticle[] = [
  {
    group: "Python",
    id: "py-gil",
    title: "The GIL, Explained Plainly",
    snippet: `import threading
# CPU-bound work won't parallelize across
# threads under CPython's GIL — use
# multiprocessing instead.`,
    body: `<h3>What is the GIL?</h3>
<p>The Global Interpreter Lock (GIL) is a mutex that protects access to Python objects, preventing multiple threads from executing Python bytecodes at once. This lock is necessary because CPython's memory management is not thread-safe.</p>

<h3>Impact on Systems Programming:</h3>
<ul>
  <li><strong>I/O-Bound Tasks:</strong> Threads work perfectly. When a thread blocks on disk or network, it releases the GIL, allowing other threads to run.</li>
  <li><strong>CPU-Bound Tasks:</strong> Threads actually make performance worse due to locking overhead. For true multi-core parallel processing, use the <code>multiprocessing</code> module instead.</li>
</ul>`
  },
  {
    group: "Python",
    id: "py-venv",
    title: "Virtual Environments (.venv)",
    snippet: `python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt`,
    body: `<h3>Why isolate dependencies?</h3>
<p>Unlike system-wide installations, a Virtual Environment creates a self-contained directory tree that contains a specific Python installation and any auxiliary libraries needed by your project.</p>
<p>Using <code>.venv</code> prevents package versions on your local machine from clashing with system utilities or other active systems projects.</p>`
  },
  {
    group: "Go",
    id: "go-channels",
    title: "Channels vs. Mutexes",
    snippet: `ch := make(chan int, 1)
ch <- 42
val := <-ch`,
    body: `<h3>The Golden Rule of Go</h3>
<p><em>"Do not communicate by sharing memory; instead, share memory by communicating."</em></p>

<h3>When to use what:</h3>
<ul>
  <li><strong>Channels:</strong> Best for transferring ownership of data, distributing units of work, or orchestrating asynchronous workflows.</li>
  <li><strong>Mutexes:</strong> Best for updating a single counter, protecting a critical cache lookup, or guarding tiny pieces of shared memory within a single struct.</li>
</ul>`
  },
  {
    group: "Go",
    id: "go-errors",
    title: "Error Wrapping with %w",
    snippet: `if err != nil {
    return fmt.Errorf("loading database: %w", err)
}`,
    body: `<h3>Preserving Error Context</h3>
<p>Since Go 1.13, the standard library supports error wrapping. Adding the <code>%w</code> verb to <code>fmt.Errorf</code> embeds the original error inside the new error.</p>
<p>This allows upstream calling routines to use <code>errors.Is(err, sql.ErrNoRows)</code> or <code>errors.As(...)</code> to inspect the root cause, while still maintaining a stack of human-readable operation logs.</p>`
  },
  {
    group: "Rust",
    id: "rs-lifetimes",
    title: "Lifetimes Are Not Durations",
    snippet: `fn first<'a>(v: &'a [i32]) -> &'a i32 {
    &v[0]
}`,
    body: `<h3>Understanding Borrow Scopes</h3>
<p>A lifetime annotation (like <code>'a</code>) does not change how long a value lives. It is merely a label that tells the compiler's borrow checker how long the reference is valid relative to other parameters.</p>
<p>Lifetimes ensure that references never outlive the heap-allocated or stack-allocated values they point to, entirely eliminating dangling pointers and double-frees at compile time.</p>`
  },
  {
    group: "Rust",
    id: "rs-ownership",
    title: "Move Semantics by Default",
    snippet: `let s1 = String::from("hello");
let s2 = s1; // s1 is moved, s1 is now invalid!`,
    body: `<h3>The Ownership Model</h3>
<p>In Rust, types that do not implement the <code>Copy</code> trait (like <code>String</code>, vectors, or heap resources) are <strong>moved</strong> during assignment. Ownership transfers completely, rendering the original binding invalid.</p>
<p>This guarantees single-owner memory management without a Garbage Collector. If you genuinely need a deep copy, call <code>s1.clone()</code> to explicitly allocate memory.</p>`
  },
  {
    group: "C++",
    id: "cpp-raii",
    title: "RAII in One Sentence",
    snippet: `std::unique_ptr<Widget> w = 
    std::make_unique<Widget>();
// Freed automatically when w goes out of scope`,
    body: `<h3>Resource Acquisition Is Initialization</h3>
<p>RAII is a standard design pattern where a resource (heap memory, database connection, file handle, socket, or mutex lock) is bound to the lifetime of a local object.</p>
<p>The resource is acquired in the object's constructor and released in its destructor. Because stack cleanup is guaranteed even when exceptions are thrown, memory leaks are mathematically avoided.</p>`
  },
  {
    group: "C++",
    id: "cpp-moves",
    title: "Move vs. Copy Constructors",
    snippet: `Widget(Widget&& other) noexcept
    : data_(other.data_) {
    other.data_ = nullptr; // Steal resource!
}`,
    body: `<h3>Eliminating Deep Copies</h3>
<p>C++11 introduced move constructors to solve the overhead of deep copying large objects (like vectors). Instead of allocating a new buffer and copying all elements, move semantics let an object "steal" the raw memory pointer of an expiring object, leaving the temporary source in a safe, empty state.</p>`
  },
  {
    group: "Shell",
    id: "sh-strict",
    title: "Strict Mode (set -euo pipefail)",
    snippet: `set -euo pipefail`,
    body: `<h3>Writing Reliable Scripts</h3>
<p>By default, bash scripts will keep executing even if commands fail or variables are undeclared. Adding this line enforces safety:</p>
<ul>
  <li><code>-e</code>: Exit immediately if any command exits with a non-zero status.</li>
  <li><code>-u</code>: Treat unset variables as an error and exit immediately.</li>
  <li><code>pipefail</code>: If any command in a pipeline fails, the whole pipeline's exit code reflects that failure.</li>
</ul>`
  },
  {
    group: "Shell",
    id: "sh-quoting",
    title: "Quote Your Variables!",
    snippet: `rm -rf "$target_dir"/*`,
    body: `<h3>Avoiding Word Splitting</h3>
<p>Always double-quote variable expansions in bash. Without double quotes, variable values are subject to word splitting (breaking spaces into separate arguments) and globbing.</p>
<p>If <code>$target_dir</code> is unquoted and is empty or contains a space, a command like <code>rm -rf $target_dir/*</code> can accidentally execute on folders you didn't intend to delete!</p>`
  }
];
export const DOC_GROUPS = ["Python", "Go", "Rust", "C++", "Shell"];
