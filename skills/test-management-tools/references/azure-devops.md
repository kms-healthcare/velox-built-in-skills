# Azure DevOps Test Plans

- **Case:** a **Test Case** work item: `System.Title`, `System.Description` (HTML: `<br>`, `<b>`),
  the steps in `Microsoft.VSTS.TCM.Steps` (one `<step>` per action, its action and expected
  result in the two `<parameterizedString>` slots), and `System.Tags`.
- **Project:** the project NAME (`System.TeamProject`), not a key.
- **Organization:** test plans → suites (static, requirement-based, query-based) → test points.
  A Test Case outside every suite does NOT show in Test Plans. When a rule or the member names
  the test plan and the suite, a new case is added to that suite right after it is created (the
  suite write tool's add-test-cases action, with the plan and suite ids as given). Never create a
  plan or a suite. With none named, the case joins no suite: say so.
- **A case's page:** `https://dev.azure.com/<organization>/<project>/_workitems/edit/<id>` (or the
  organization's own server URL, as the work item's links give it).
- **Traceability:** ONE "Tests / Tested By" link, written from the case to the requirement work
  item, never also its reverse. The cases already written for a work item are its "Tested By"
  relations.
- **Steps** have no Test Data slot: the data goes into the step's action text.
- **Runs:** test runs with results per test point.
