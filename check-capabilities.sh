#!/bin/bash
for dir in /home/ios-id/eos/workspace/capabilities/*/; do
  name=$(basename "$dir")
  has_def=$(test -f "${dir}definition/capability.yaml" && echo "YES" || echo "NO")
  has_impl=$(test -d "${dir}implementation" && echo "YES" || echo "NO")
  has_test=$(test -d "${dir}tests" -o -d "${dir}test" && echo "YES" || echo "NO")
  has_git=$(cd /home/ios-id/eos/workspace && git check-ignore -q "${dir}" || git ls-files --error-unmatch "${dir}" > /dev/null 2>&1 && echo "YES" || echo "NO")
  echo "${name}: def=${has_def}, impl=${has_impl}, test=${has_test}, git=${has_git}"
done