#!/bin/bash
for dir in /home/ios-id/eos/workspace/products/*/; do
  name=$(basename "$dir")
  has_eos=$(test -f "${dir}eos.yaml" && echo "YES" || echo "NO")
  has_binding=$(test -f "${dir}product.binding.yaml" && echo "YES" || echo "NO")
  has_runtime=$(test -d "${dir}runtime" && echo "YES" || echo "NO")
  has_tests=$(test -d "${dir}tests" && echo "YES" || echo "NO")
  has_evidence=$(test -d "${dir}evidence" && echo "YES" || echo "NO")
  has_git=$(cd /home/ios-id/eos/workspace && git ls-files --error-unmatch "${dir}" > /dev/null 2>&1 && echo "YES" || echo "NO")
  echo "${name}: eos=${has_eos}, binding=${has_binding}, runtime=${has_runtime}, tests=${has_tests}, evidence=${has_evidence}, git=${has_git}"
done