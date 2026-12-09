## ADDED Requirements

### Requirement: A Survey Kind Is Declared In One Entry

Each survey node kind SHALL be declared once, with the icon, the field component and the extras that its creator and its runner draw it with, and a consumer SHALL read that declaration rather than a map of its own keyed by kind.

#### Scenario: a survey kind is drawn by its own declaration

- **GIVEN** a survey document holding a question of one kind
- **WHEN** the creator's canvas and the runner draw that question
- **THEN** both take its icon and its field component from the kind's one declaration

#### Scenario: a survey kind with no extras draws none

- **GIVEN** a survey kind whose declaration names no extras
- **WHEN** a question of that kind is drawn
- **THEN** no extras component is drawn for it

### Requirement: An Editor Mounts Its Shell From One Declaration

An editor SHALL declare its editor type, layout, and panel and region names once, beside its layout, and its shell SHALL take that declaration and the editor's context as its only inputs. An editor whose registry closes over its open resource keeps that registry where it builds it, until phase 2 of this change decides its declaration.

#### Scenario: an editor's shell draws the regions its declaration names

- **GIVEN** an editor declaration whose layout names two regions with registered content
- **WHEN** the editor mounts
- **THEN** both regions draw their registered content

#### Scenario: an editor with no mode or tool reports only its selection

- **GIVEN** an editor whose context has no mode and no tool
- **WHEN** its shell reads the context
- **THEN** the mode and the tool are empty strings, and its selection alone decides which panels show

### Requirement: A Dashboard's Grid Reads Its Layout Options From The Dashboard

The grid components of a dashboard SHALL read its collision mode and compact type from the dashboard that holds them, and SHALL NOT take either as a prop passed down from the component above.

#### Scenario: a visual's preview and its editor read the same compact type

- **GIVEN** a dashboard whose compact type is set to one value
- **WHEN** its editor and a visual's preview draw
- **THEN** both lay out with that compact type

#### Scenario: a group's visuals keep the layout options of the dashboard that holds them

- **GIVEN** a group nested inside another group in a dashboard
- **WHEN** the inner group draws
- **THEN** its visuals lay out with the dashboard's collision mode

### Requirement: A PDF Viewer's Parts Read Its State From The Viewer

Each part of a PDF viewer SHALL read the viewer's document state and its annotations state from the viewer that provides them, and SHALL NOT take either as a prop.

#### Scenario: a viewer part reads the state its viewer provides

- **GIVEN** a viewer with a loaded document
- **WHEN** its toolbar draws
- **THEN** the page count it shows is the viewer's own

#### Scenario: a viewer part drawn outside a viewer throws a named error

- **GIVEN** a viewer part mounted with no viewer above it
- **WHEN** the part sets up
- **THEN** setup throws a named error rather than drawing empty
