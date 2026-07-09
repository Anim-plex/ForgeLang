import { Course } from "../types";

export const COURSES: Course[] = [
  {
    id: "python-1",
    title: "Python Systems Fundamentals",
    language: "python",
    level: "beginner",
    description: "Master string operations, dictionaries, and low-level CLI patterns in Python.",
    lessons: [
      {
        id: "py-word-counter",
        title: "Word-Frequency Counter",
        fileName: "word_counter.py",
        level: "Python Fundamentals · Lesson 1 of 3",
        body: `<h3>The Challenge</h3>
<p>Write a function <code>word_freq(text: str) -> dict</code> that analyzes a block of text and returns a dictionary mapping each lowercase word to its count. Split on spaces and remove punctuation.</p>

<h3>Requirements:</h3>
<ul>
  <li>Words must be <strong>case-insensitive</strong> (e.g., "The" and "the" should merge to "the").</li>
  <li>Strip trailing or leading punctuation characters from each word: <code>.</code>, <code>,</code>, <code>!</code>, <code>?</code>.</li>
  <li>Return a standard Python <code>dict</code>, not a Counter or other utility collections.</li>
</ul>

<h3>Check your imports:</h3>
<p>Keep it pure standard library. No third-party packages needed!</p>`,
        starterCode: `def word_freq(text: str) -> dict:
    # TODO: Implement word frequency map
    # 1. Lowercase the input
    # 2. Split on whitespace
    # 3. Strip punctuation
    # 4. Map and count
    return {}

if __name__ == "__main__":
    sample = "The quick fox. The fox runs!"
    print(word_freq(sample))
`,
        tests: [
          "word_freq('a a b') should return {'a': 2, 'b': 1}",
          "word_freq('Hi! hi.') should strip punctuation and return {'hi': 2}",
          "word_freq('') should handle empty inputs and return {}"
        ]
      },
      {
        id: "py-logger-decorator",
        title: "Profiling Decorators",
        fileName: "profiler.py",
        level: "Python Fundamentals · Lesson 2 of 3",
        body: `<h3>The Challenge</h3>
<p>Create a python decorator <code>profile_call(func)</code> that wraps functions and prints their execution arguments to standard out alongside the execution.</p>

<h3>Requirements:</h3>
<ul>
  <li>The decorator must print exactly: <code>"Calling {func_name} with args={args}"</code> when wrapping.</li>
  <li>Must maintain the original function's name and docstring (hint: use <code>functools.wraps</code>).</li>
  <li>Must return the wrapped function's original output.</li>
</ul>`,
        starterCode: `import functools

def profile_call(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        # TODO: Print "Calling <func_name> with args=<args>"
        # Then invoke and return the function result
        return func(*args, **kwargs)
    return wrapper

@profile_call
def multiply(a, b):
    return a * b

if __name__ == "__main__":
    print(multiply(4, 5))
`,
        tests: [
          "Decorator outputs 'Calling multiply with args=(4, 5)'",
          "Decorator preserves function name 'multiply'",
          "multiply(3, 3) still returns 9"
        ]
      }
    ]
  },
  {
    id: "go-1",
    title: "Go Concurrent Pipelines",
    language: "go",
    level: "intermediate",
    description: "Deep dive into goroutines, channels, and waitgroups for high-performance pipelines.",
    lessons: [
      {
        id: "go-fan-out",
        title: "Fan-Out Pattern",
        fileName: "fanout.go",
        level: "Goroutines & Channels · Lesson 1 of 2",
        body: `<h3>The Challenge</h3>
<p>Implement the <code>sumLengths(items []string) int</code> function in Go. It should spawn a separate goroutine for each string slice element, send its length back over a channel, and aggregate the sum on the main routine.</p>

<h3>Requirements:</h3>
<ul>
  <li>Use a <code>sync.WaitGroup</code> to guarantee all goroutines finish processing before closing channels.</li>
  <li>Close the channel from the sender context.</li>
  <li>Ensure there are no data races — compiling with <code>-race</code> must pass.</li>
</ul>`,
        starterCode: `package main

import (
	"fmt"
	"sync"
)

func sumLengths(items []string) int {
	// TODO: Spawn goroutines, push lengths to channel, aggregate, and return
	return 0
}

func main() {
	items := []string{"go", "rust", "python"}
	fmt.Printf("Total length: %d\\n", sumLengths(items))
}
`,
        tests: [
          "sumLengths([]) should return 0",
          "sumLengths(['go']) should return 2",
          "sumLengths(['hello', 'world']) should run concurrently and return 10"
        ]
      }
    ]
  },
  {
    id: "rust-1",
    title: "Rust Borrow Checker",
    language: "rust",
    level: "intermediate",
    description: "Unlock systems speed by mastering lifetimes, borrow checking, and zero-cost abstraction.",
    lessons: [
      {
        id: "rust-lifetimes",
        title: "Borrow, Don't Clone",
        fileName: "lib.rs",
        level: "Ownership & Borrowing · Lesson 1 of 2",
        body: `<h3>The Challenge</h3>
<p>Write a generic function <code>longest<'a>(a: &'a str, b: &'a str) -> &'a str</code> that returns the longer of two string slices without taking ownership of either.</p>

<h3>Requirements:</h3>
<ul>
  <li>No allocation allowed — the checker greps the file to ensure no calls to <code>.clone()</code>, <code>.to_string()</code>, or <code>String::from</code> are inside your function.</li>
  <li>If strings are of equal length, return the first argument (<code>a</code>).</li>
</ul>`,
        starterCode: `fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    // TODO: Compare lengths and return reference with appropriate lifetime
    a
}

fn main() {
    let s1 = String::from("systems");
    let s2 = String::from("programming");
    println!("Longest is: {}", longest(&s1, &s2));
}
`,
        tests: [
          "longest('a', 'bb') should return 'bb'",
          "longest('xy', 'zz') should return first argument 'xy'",
          "Source code does not invoke allocation methods like .clone()"
        ]
      }
    ]
  },
  {
    id: "cpp-1",
    title: "Modern C++ Memory Management",
    language: "cpp",
    level: "advanced",
    description: "Write ultra-safe C++ using RAII, smart pointers, and moving semantics.",
    lessons: [
      {
        id: "cpp-raii",
        title: "RAII File Guard",
        fileName: "guard.cpp",
        level: "RAII & Smart Pointers · Lesson 1 of 2",
        body: `<h3>The Challenge</h3>
<p>Implement a clean <code>FileGuard</code> class that encapsulates raw resource management (C-style file descriptors).</p>

<h3>Requirements:</h3>
<ul>
  <li>Constructor opens the file descriptor; Destructor closes it automatically to prevent resource leaks.</li>
  <li><strong>Disable copying:</strong> Delete both the copy constructor and copy assignment operator.</li>
  <li>Ensure safe transfer of resources on moves: the move constructor must null out the source object.</li>
</ul>`,
        starterCode: `#include <cstdio>
#include <utility>

class FileGuard {
public:
    explicit FileGuard(const char* path) {
        // TODO: Open file handle
    }
    
    ~FileGuard() {
        // TODO: Safe close
    }

    // Disable copies
    FileGuard(const FileGuard&) = delete;
    FileGuard& operator=(const FileGuard&) = delete;

    // Allow moves
    FileGuard(FileGuard&& other) noexcept {
        // TODO: Steal handle, set other's handle to nullptr
    }

private:
    FILE* fp_ = nullptr;
};

int main() {
    // Testing boundary
    return 0;
}
`,
        tests: [
          "File automatically closes on scope exit (RAII)",
          "Copy assignment operator is deleted and fails to compile",
          "Moves safely transfer file handle ownership"
        ]
      }
    ]
  },
  {
    id: "shell-1",
    title: "Bash Scripting & Automation",
    language: "shell",
    level: "beginner",
    description: "Write rock-solid deployment and monitoring scripts using strict mode bash.",
    lessons: [
      {
        id: "shell-strict",
        title: "Strict Mode Deploy Script",
        fileName: "deploy.sh",
        level: "Automating Deploys · Lesson 1 of 2",
        body: `<h3>The Challenge</h3>
<p>Enable extreme safety in a standard bash build script so that unexpected environment states fail fast.</p>

<h3>Requirements:</h3>
<ul>
  <li>Define the safe strict mode using the <code>set</code> command (include error-exit, unset-variable detection, and pipeline failure propagation).</li>
  <li>Register an <code>ERR</code> signal trap that prints the line number (<code>$LINENO</code>) of any command failure before exiting.</li>
</ul>`,
        starterCode: `#!/usr/bin/env bash
# TODO: Enable strict mode (-euo pipefail)
# TODO: Set up trap on ERR to print line failure

echo "Building core binaries..."
# This command fails on purpose to test your trap trigger
false 

echo "This message should NEVER be reached if strict mode is set correctly!"
`,
        tests: [
          "Script registers -euo pipefail settings",
          "Script registers exit-on-error trap on ERR signal",
          "Script exits with non-zero code upon running the failing command"
        ]
      }
    ]
  }
];
