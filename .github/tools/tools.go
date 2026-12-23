//go:build tools

// Package tools pins the version of actionlint used by the workflows / lint
// check. Dependabot updates it through go.mod (see documentation/specs/11_controles.md).
package tools

import _ "github.com/rhysd/actionlint/cmd/actionlint"
