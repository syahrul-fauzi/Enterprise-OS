#!/bin/bash
total_commands=0
echo "=== COMMAND INVENTORY ==="
echo ""

for dir in /home/ios-id/eos/workspace/capabilities/*/; do
  cap_name=$(basename "$dir")
  command_dir="${dir}implementation/commands"
  if [ -d "$command_dir" ]; then
    for cmd_file in "$command_dir"/*.ts; do
      if [ -f "$cmd_file" ]; then
        cmd_count=$(grep -c "createCommand\|export const.*Command\|command:" "$cmd_file" 2>/dev/null || echo "0")
        if [ "$cmd_count" -gt 0 ]; then
          echo "Capability: ${cap_name} - $(basename "$cmd_file") - ${cmd_count} commands"
          total_commands=$((total_commands + cmd_count))
        fi
      fi
    done
  fi
done

for dir in /home/ios-id/eos/workspace/products/*/; do
  prod_name=$(basename "$dir")
  command_dir="${dir}implementation/commands"
  if [ -d "$command_dir" ]; then
    for cmd_file in "$command_dir"/*.ts; do
      if [ -f "$cmd_file" ]; then
        cmd_count=$(grep -c "createCommand\|export const.*Command\|command:" "$cmd_file" 2>/dev/null || echo "0")
        if [ "$cmd_count" -gt 0 ]; then
          echo "Product: ${prod_name} - $(basename "$cmd_file") - ${cmd_count} commands"
          total_commands=$((total_commands + cmd_count))
        fi
      fi
    done
  fi
done

echo ""
echo "=== TOTAL COMMANDS: ${total_commands} ==="