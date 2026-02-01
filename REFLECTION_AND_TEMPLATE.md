# Reflection: What Makes a Great Prompt?

Prompt engineering is essentially about defining a precise problem space. Through these three challenges—Email Validation, Data Table, and LRU Cache—I’ve realized that the quality of the generated code is a direct function of the structure and specificity of the prompt.

In Challenge 1, I saw that an unconstrained input leads to a generic output. The V1 prompt ("Write a regex...") produced a working but insecure function because I didn't define the boundary conditions. By explicitly adding constraints in V2—like RFC compliance and ReDoS prevention—I forced the model to handle edge cases it normally ignores. It suggests that LLMs prioritize the most probable (often simplest) solution unless explicitly directed to handle complexity.

Challenge 2 demonstrated the efficiency of context setting. Using the "Senior Frontend Engineer" persona in V3 wasn't just decorative; it acted as a macro for technical standards. By analyzing the output, I noticed that this specific context triggered the inclusion of advanced patterns like type safety and performance optimization (e.g., `useMemo`). This indicates that "roles" are effective shortcuts for loading a specific set of engineering best practices.

In Challenge 3, the key was reducing ambiguity through examples. Words can be interpreted in multiple ways, but code is deterministic. By V3, providing a concrete usage example (`cache.set(...)`) eliminated the model's need to guess the API signature, resulting in an implementation that matched my expectations exactly.

Overall, writing a prompt feels similar to writing a technical specification. The goal is to narrow the search space. By clearly defining the inputs, constraints, and expected data formats, we reduce the cognitive load on the model and minimize the chance of logic errors. The progression from V1 to V3 in these challenges confirms that investing effort in a rigorous prompt definition is the most reliable way to get high-quality code.

---

# Personal Prompt Template


```markdown
# Role
[Act as a Senior Role, e.g., Senior Full Stack Engineer / Cyber Security Expert]
You are an expert in [Specific Technologies, e.g., TypeScript, React, Node.js].

# Context
[Why are we doing this? e.g., We are building a high-performance e-commerce dashboard.]
[What is the problem? e.g., The current data table is slow when rendering 1000+ rows.]

# Task
[Action Verb] [Deliverable]
Example: Create a reusable DataGrid component that supports virtual scrolling.

# Constraints
- **Performance**: [e.g., Must handle 10k items without lag]
- **Tech Stack**: [e.g., React 18, Tailwind CSS, no third-party libraries]
- **Security**: [e.g., Sanitize all inputs]
- **Style**: [e.g., Functional programming, no classes]

# Requirements
1. [Requirement A]
2. [Requirement B]

# Examples
Input:
[Example Input]

Expected Output:
[Example Output]

# Output Format
Please provide:
1. File structure tree
2. Fully commented code for [Main Component]
3. A usage example
```
