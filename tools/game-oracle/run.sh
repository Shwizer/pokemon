#!/usr/bin/env bash
# Chạy Lua 5.3 với địa chỉ bộ nhớ và thời gian cố định: thứ tự pairs() và băm chuỗi của Lua phụ thuộc cả hai.
exec setarch "$(uname -m)" -R faketime -f '2024-09-14 10:05:57' lua5.3 "$@"
