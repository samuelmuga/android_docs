import os

BASE = r"C:\Users\Samuel Waweru\Desktop\docs\and\android_handybook\src\pages\part4-managers"

TEMPLATE = '''import { Diagram } from '../../components/ui/diagram'
import { CodeBlock } from '../../components/ui/code-block'
import { QuizCard } from '../../components/ui/quiz-card'
import { ExerciseCard, Callout } from '../../components/ui/exercise-card'
import { Link } from 'react-router-dom'

export default function {title}Page() {{
  return (
    <div className="prose dark:prose-invert max-w-none">
      <h1>{title}</h1>

      <h2>Definition</h2>
      <p>{definition}</p>

      <Callout type="note" title="Architecture note">
        {definition_callout}
      </Callout>

      <h2>Responsibilities</h2>
      <ul>
        {responsibilities}
      </ul>

      <h2>Framework Package</h2>
      <p>{framework_package}</p>

      <CodeBlock
        title="Obtaining the {title}"
        language="kotlin"
        kotlin="{kotlin_obtain}"
        java="{java_obtain}"
      />

      <h2>Related System Service</h2>
      <p>{related_service}</p>

      {diagrams}

      <h2>Binder Communication</h2>
      <p>{binder}</p>

      <CodeBlock
        title="The Binder interface behind the manager"
        language="java"
        code="{binder_code}"
      />

      <h2>Permissions</h2>
      <ul>
        {permissions}
      </ul>

      <h2>API Level Differences</h2>
      <ul>
        {api_differences}
      </ul>

      <h2>Public Methods</h2>
      <ul>
        {public_methods}
      </ul>

      <h2>Method Explanations</h2>
      <p>{method_explanations}</p>

      {code_examples}

      <h2>Common Exceptions</h2>
      <ul>
        {common_exceptions}
      </ul>

      <h2>Performance</h2>
      <p>{performance}</p>

      <Callout type="warning" title="Performance tip">
        {performance_tip}
      </Callout>

      <h2>Security</h2>
      <p>{security}</p>

      <h2>Interview Questions</h2>
      {quizzes}

      <h2>Exercises</h2>
      {exercises}

      <Callout type="tip" title="Related pages">
        {callout_related}
      </Callout>

      <Link to="/" className="text-primary hover:text-primary-dark">← Back to Home</Link>
    </div>
  )
}}
'''

# We'll generate all managers by writing raw TSX files directly to avoid
# excessive template escaping complexity. We define a helper that appends
# to the output file.
def write_page(path, content):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

print("Script ready")
