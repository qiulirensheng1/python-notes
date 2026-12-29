---
layout: post
title: Java 基础面试题及答案
date: 2026-12-29 00:00:00
permalink: java-basics/
categories: [Java]
tags: [Java, 基础语法, 面试题]
comments: false
disableNunjucks: true
---

12 个专题，每篇 36 题，共 432 道 Java 面试题。遇到代码题时，可以先判断能否编译、写出预期输出，再对照答案。

<!-- more -->

<link rel="stylesheet" href="notes.css">
<div id="java-search">
  <label for="java-query">搜索题目</label>
  <input id="java-query" type="search" placeholder="例如 自动装箱、hashCode、Stream" autocomplete="off" disabled>
  <div id="java-count" role="status"></div>
  <ul id="java-results" hidden></ul>
</div>
<script src="search.js" defer></script>

## 专题目录

| 专题 | 主要内容 |
| --- | --- |
| [01. 基本数据类型与包装类](primitives/) | 类型转换、数值精度、自动装箱与拆箱 |
| [02. String 字符串](strings/) | 不可变性、常量池、字符串拼接与编码 |
| [03. 面向对象与多态](polymorphism/) | 重载与重写、抽象类、接口与多态调用 |
| [04. Object 类与对象机制](objects/) | 对象判等、哈希值、值传递与对象复制 |
| [05. Java 关键字与执行顺序](keywords/) | 访问权限、初始化顺序、运算符与流程控制 |
| [06. 泛型](generics/) | 类型参数、通配符、类型擦除与堆污染 |
| [07. 反射与动态代理](reflection/) | 类信息、方法调用、代理对象与调用处理器 |
| [08. 注解](annotations/) | 保留策略、注解继承、反射读取与字段校验 |
| [09. 异常处理](exceptions/) | 异常传播、资源关闭、异常链与业务异常 |
| [10. Java 8 特性与函数式编程](java8/) | Lambda、函数式接口、Stream 与 Optional |
| [11. IO 流与序列化](io/) | 字节流与字符流、缓冲、文件读写与对象流 |
| [12. 常用 API 与特殊语法](apis/) | 金额计算、日期时间、枚举、内部类与可变参数 |

## 从实际问题开始

- **成绩录入**　[怎样区分零分和未录入？计算平均分时如何处理？](primitives/#q36)
- **订单判等**　[不同租户的订单号可能相同，怎样设计 `equals` 和 `hashCode`？](objects/#q18)
- **支付扩展**　[新增支付渠道时，如何用多态减少散落的条件判断？](polymorphism/#q36)
- **批量导入**　[如何分别处理单行格式错误和整个文件读取失败？](exceptions/#q36)
- **日志分析**　[文件比可用内存还大，怎样逐步读取？遇到超长行怎么办？](io/#q18)
- **金额换算**　[怎样把元精确转换成整数分，并发现精度损失和溢出？](apis/#q07)
