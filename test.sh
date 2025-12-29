#!/bin/bash

echo "=== Open Meeting Mind 项目测试 ==="
echo ""

# 测试首页
echo "1. 测试首页..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
if [ "$STATUS" = "200" ]; then
  echo "✅ 首页正常 (HTTP $STATUS)"
else
  echo "❌ 首页异常 (HTTP $STATUS)"
fi

# 测试配置页面
echo "2. 测试配置页面..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/config)
if [ "$STATUS" = "200" ]; then
  echo "✅ 配置页面正常 (HTTP $STATUS)"
else
  echo "❌ 配置页面异常 (HTTP $STATUS)"
fi

# 测试录音页面
echo "3. 测试录音页面..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/record)
if [ "$STATUS" = "200" ]; then
  echo "✅ 录音页面正常 (HTTP $STATUS)"
else
  echo "❌ 录音页面异常 (HTTP $STATUS)"
fi

echo ""
echo "=== 测试完成 ==="
echo ""
echo "访问地址："
echo "- 首页: http://localhost:3000"
echo "- 配置: http://localhost:3000/config"
echo "- 录音: http://localhost:3000/record"
