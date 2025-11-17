
# Strategy

- Come up with an initial prompt, specify:
    - technology
    - files in context (existing api documentation, swagger definitions, etc.)
    - initial requirements overview
    - user stories

- Refine the prompt using ChatGPT.

# Initial Prompt

The files in context describe an API used to dynamically generate text using placeholders to insert values. One is a Swagger specification of the QikAPI and the other is a getting started guide as to use QikAPI.

The QikApi REST API is a comprehensive web service that exposes all functionality of the Qik template generation library through simple HTTP endpoints. Qik is a script-based template generation library that provides: 

- Dynamic Variables - Define and manipulate text values
- Text Transformations - Convert text using 20+ built-in functions
- Conditional Logic - Use if-else, switch, and ternary operators
- Encoding/Decoding - Handle Base64, URL, and HTML encoding
- Code Generation - Generate formatted code with proper indentation
- Form Generation - Extract UI metadata for dynamic form creation

{{ ‼️**TODO**: Insert files in-context files - will be inserted later }}

### Solution Specification
I would like to build an Angular application that can serve as a front-end to this API. The Angular application base is in place and has the following specification:

```
Angular CLI: 18.2.21
Node: 20.18.0
Package Manager: npm 10.8.2
OS: win32 x64

Angular: 18.2.14
... animations, cdk, common, compiler, compiler-cli, core, forms
... material, platform-browser, platform-browser-dynamic, router

Package                         Version
---------------------------------------------------------
@angular-devkit/architect       0.1802.21
@angular-devkit/build-angular   18.2.21
@angular-devkit/core            18.2.21
@angular-devkit/schematics      18.2.21
@angular/cli                    18.2.21
@schematics/angular             18.2.21
rxjs                            7.8.2
typescript                      5.5.4
zone.js                         0.14.10
```

I'm essentially designing a templating + composition engine as SPA web application.
- Document fragments are processed and compiled into a set of documents.
- Many fragments make up a document.
- A fragment may be associated with one or more document.
- A document bundle defines a set of output document templates or definitions.
- These document definitions are defined by how they are composed by document fragments which are in turn processed using a single bundle Qik script.
- There is always only one Qik script defined for a document bundle. The documents within that bundle are highly cohesive.
- A single Qik Script in a document bundle drives the engine that transforms the placeholder symbols into values in document fragments. 
- The documents that are generated are almost always going to be markdown files from the point of view of this solution.

One example of how this will be used is in the case of a developer that needs to follow a set instructions but details such as branch names, issue IDs and other details are always changing. By providing inputs he can generate documentation on the fly that will allow him to follow the instructions (perhaps a set of deployment steps) and simply copy and paste the dynamic content that is provided through placeholder replacement to speed up his task.

Another example might be template classes and structures following a standardized way of doing things while he codes. Not that different from VS Code Snippets for example, where the developer defines input variables to transform into class names and variable names based on the transformations that occur on the input variables and are defined in the template text.

All document bundle data will initially be stored in local storage for the first iteration (but with a view of moving storage to a backend server if necessary later on).

### Use Cases

Below are a collection of user stories that will need to be implemented in order for this application to be usable.

#### Create a new document bundle
- As a user, I want to create a new document bundle so that I can generate output documents.
- This document bundle will consist of a single Qik script, A set of document fragments, and a list of output document definitions.

It will include the following child user stories:

- Edit Qik script.
- Manage document fragments.
- Manage document output definitions.

#### Delete a document bundle
As a user, I'd like to delete document bundle so that I can remove unneeded or redundant bundles.

#### Export a document bundle
As a user, I'd like to export a document bundle to back it up for restoration later if needed.

#### Import a document bundle
As a user, I'd like to import a document bundle so that I can restore it again for use.

#### Edit Qik script
As a user, I'd like to edit the Qik script to generate UI Widgets for input and to define transformation functions to transform the input into useful output. This output will be injected in place of the placeholders defined in the document fragments.

- UI Widgets are generated using the Qik API `POST /api/qik/widgets`.

#### Generate output markdown documents
As a user, I'd like to generate output markdown or code documents and view the output in the application as well as have the ability to save the documents so that I may make use of the output for my daily activities.

- Documents are generated using `POST /api/qik/generate`. Although the API is filetype agnostic, this application will always generate markdown content.

Generating output documents involved the following child user stories.

- Provide input and execute a command to generate document output.
- View the document output.

#### Provide input and execute a command to generate document outpu. 
As a user, I'd like to provide inputs in order to change the dynamic input to be transformed and injected into document fragment copies before they are combined into output documents so that I may generate different content based on these values.

- UI Widgets are generated as inputs on the frontend using the backend `POST /api/qik/widgets` endpoint.
- These UI Widgets provide user input that drives most of the dynamic process of document generation. Given a set of inputs
- A single command would then generate the document output.

#### View the document output
A a user, I want to view the document output that I have generated and download it as a markdown document so that I can easily copy and paste the content else where and or easily follow the instructions.
- The document output should be available for the user to view or download as markdown content.
- The user should be able to easily click navigate from output document to output document once generation has occurred within the application.

#### Manage document fragments
As a user, I want to add, remove, and edit document fragments within a document bundle so that I can manage the content available for my document output definitions.


### Manage document output definitions
As a user, I want to add, remove, and edit document definitions within a document bundle so that I can manage the content that will be generated.
- Documents are made up of an ordered list of document fragments.
- The user will be able to select from the list of document fragments available in the document bundle and use them to make up the content of the document output.
- The user will be able to reorder the fragments and how they will be appended to the document output when the document is generated.

# Make content more concise

Ask ChatGPT to make the content more concise:

I'm going to provide you with a solution specification that will be used as a prompt to build a new SPA Angular web application. Do not try to implement the specification. I would have you help me improve the prompt so that it is much clearer and concise without losing any useful information.

Note that the documents to be provided in context will not be provided until later.

Analyze the specification and then ask me questions about anything that is unclear about this specification. Look for:
- Potential ambiguities.
- Potential gaps in the specification.
- Any unclear or conflicting statements.
- Anything that may negatively affect the implementation of this specification.

Let's approach every question in a step in a set of steps. Each step will start with you asking me a question. I will then answer the question. You'll provide a summary of what you understand from our interaction in this step. If I'm happy, I'll ask you to continue to the next question by simply stating "continue". Otherwise, I might provide more clarity which you will then provide a summary for. This cycle may continue for each step until I say "continue".

Once you're happy with all the answers I've provided to your questions and you are clear about the specification and what is needed to implement the solution, you'll provide me with a concise, non-ambiguous, complete and improved version of the prompt specification.

Ready for the content?