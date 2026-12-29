---
layout: page
title: Java 面试题 01 · 基本数据类型与包装类
date: 2026-12-29 00:00:00
description: 类型转换、数值精度、自动装箱与拆箱。本专题共 36 道面试题，附答案与代码示例。
java_topic: 1
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Java 有哪八种基本数据类型？对应的包装类、位数和默认值是什么？

**答** 下表中的默认值适用于基本类型字段和新建数组的元素。

| 基本类型 | 包装类 | 位数 | 取值范围或含义 | 默认值 |
|----------|--------|------|----------------|--------|
| `byte` | `Byte` | 8 | −128 到 127 | `0` |
| `short` | `Short` | 16 | −32 768 到 32 767 | `0` |
| `int` | `Integer` | 32 | −2³¹ 到 2³¹−1 | `0` |
| `long` | `Long` | 64 | −2⁶³ 到 2⁶³−1 | `0L` |
| `float` | `Float` | 32 | 单精度浮点数 | `0.0F` |
| `double` | `Double` | 64 | 双精度浮点数 | `0.0D` |
| `char` | `Character` | 16 | 0 到 65 535，一个 UTF-16 代码单元 | `'\u0000'` |
| `boolean` | `Boolean` | Java 语言未规定存储位数 | `true` 或 `false` | `false` |

## 02. Java 已经有基本类型，为什么还需要包装类？

**答** 包装类可以在要求对象的地方表示基本类型的值。例如，泛型类型参数可以写成 `Box<Integer>`，不能写成 `Box<int>`。包装类还可以用 `null` 表示缺失，并提供字符串解析、数值比较和进制转换等方法。

## 03. 八个包装类都继承 Number 吗？它们的值可以修改吗？

**答** 只有 `Byte`、`Short`、`Integer`、`Long`、`Float`、`Double` 继承 `Number`。`Character` 和 `Boolean` 不继承它。八种包装类的对象都不可变，变量可以重新指向另一个对象。

## 04. 成员变量、局部变量和数组元素都会自动获得默认值吗？

**答** 实例字段、静态字段和新建数组的元素都会获得默认值。`new int[1]` 的第一个元素是 `0`，`new Integer[1]` 的第一个元素是 `null`。局部变量必须在读取前明确赋值，否则编译失败，即使它的类型是 `Integer` 也一样。

## 05. 一个 char 能表示所有汉字吗？以下两行各输出多少？

```java
String text = "中\uD840\uDC00";
System.out.println(text.length());
System.out.println(text.codePointCount(0, text.length()));
```

**答** 不能。依次输出 **3、2**。`'中'` 占一个 `char`，扩展区汉字 U+20000 需要一对代理项，占两个 `char`。`length()` 统计 UTF-16 代码单元，`codePointCount` 统计 Unicode 码点。

## 06. 为什么 `long n = 3_000_000_000;` 和 `float f = 0.5;` 都无法编译？

**答** 不带 `L` 的这个十进制整数字面量超出了 `int` 的范围，应写 `3_000_000_000L`。浮点字面量 `0.5` 默认为 `double`，赋给 `float` 需要显式窄化，也可以直接写成 `0.5F`。

## 07. 两个 byte 相加是什么类型？`'A' + 1` 和 `"A" + 1` 分别得到什么？

**答** 两个 `byte` 相加会先提升为 `int`。普通二元数值运算按 `double`、`float`、`long`、`int` 的顺序确定共同类型。`'A' + 1` 是数值加法，得到整数 `66`。`"A" + 1` 是字符串拼接，得到 `"A1"`。

## 08. 为什么 `byte b = 1;` 能编译，`int n = 1; byte b = n;` 却不能？

**答** 赋值时，编译器允许把范围内的 `int` 常量表达式隐式窄化为 `byte`。普通变量 `n` 不满足常量表达式的条件。改成 `final int n = 1;` 就可以，但 `final int n = Integer.parseInt("1");` 仍然不行，因为方法调用的结果不属于编译期常量。

## 09. 方法声明为 `void accept(byte value)`，为什么不能直接调用 `accept(1)`？

**答** `1` 是 `int` 字面量。方法调用不支持上一题中赋值时的常量隐式窄化。可以调用 `accept((byte) 1)`，也可以先声明 `byte b = 1;`，再调用 `accept(b)`。

## 10. `b += 1` 和 `b = b + 1` 完全等价吗？下面的代码输出什么？

```java
byte b = 127;
int sum = b + 1;
b += 1;
System.out.println(sum);
System.out.println(b);
```

**答** 依次输出 **128、−128**。`b + 1` 的结果是 `int`，直接写 `b = b + 1` 会编译失败。这里的 `b += 1` 相当于 `b = (byte) (b + 1)`，窄化后只保留低 8 位，得到 −128。复合赋值还有一个特点，左侧表达式只求值一次。

## 11. `i++` 和 `++i` 有什么区别？为什么 `i = i++` 执行后值没变？

**答** `i++` 返回自增前的值，`++i` 返回自增后的值。假设 `i` 初始为 5，执行 `i = i++` 时，右侧先保存旧值 5，并让 `i` 变为 6。最后外层赋值又把旧值 5 写回 `i`。

## 12. `double a = 5 / 2;` 的结果为什么是 2.0？`-5 / 2` 又是多少？

**答** 两个操作数都是整数，先做整数除法，商向零截断，所以 `5 / 2` 得到 `2`，赋值后变成 `2.0`，而 `-5 / 2` 得到 `-2`。要得到 `2.5`，可以写 `(double) 5 / 2`。写成 `(double) (5 / 2)` 已经丢掉了小数部分。

## 13. 为什么用 long 接收乘法结果仍然可能溢出？下面三行分别输出什么？

```java
int price = 50_000, count = 50_000;
long a = price * count;
long b = (long) (price * count);
long c = (long) price * count;
System.out.println(a);
System.out.println(b);
System.out.println(c);
```

**答** 依次输出 **−1794967296、−1794967296、2500000000**。前两次都先按 `int` 相乘，溢出后转为 `long` 无法恢复原值。第三次在乘法前把一个操作数转成 `long`，整个乘法按 `long` 计算。

## 14. 普通整数运算溢出会抛异常吗？如何主动发现溢出？

**答** 普通整数加、减、乘发生溢出时会回绕，例如 `Integer.MAX_VALUE + 1` 得到 `Integer.MIN_VALUE`。需要检测溢出时，可用 `Math.addExact`、`Math.subtractExact`、`Math.multiplyExact`。将 `long` 转为 `int` 时可用 `Math.toIntExact`，超出范围会抛出 `ArithmeticException`。

## 15. `Math.abs(Integer.MIN_VALUE)` 为什么还是负数？

**答** 结果是 **−2147483648**。`int` 的最小值为 −2³¹，最大值只有 2³¹−1，无法表示正数 2³¹。先拓宽再取绝对值，写成 `Math.abs((long) Integer.MIN_VALUE)`，就能得到 `2147483648L`。

## 16. 从 int 转为 float 属于拓宽转换，为什么还会丢失精度？

```java
int n = 16_777_217;
float f = n;
System.out.println((int) f);
System.out.println(n == f);
System.out.println(n == (int) f);
```

**答** 依次输出 **16777216、true、false**。`float` 有 24 位二进制有效精度，无法精确表示 2²⁴+1。第一次比较把 `n` 也转为 `float`，两边舍入到同一个值。第二次按整数比较，能看出相差 1。

## 17. 为什么 `0.1 + 0.2 == 0.3` 为 false？金额计算怎么处理？

**答** `0.1` 和 `0.2` 的二进制表示无限循环，保存和运算时都会发生舍入。这里的和是 `0.30000000000000004`。金额可以用整数分表示，也可以用 `new BigDecimal("0.1").add(new BigDecimal("0.2"))` 得到精确的十进制 `0.3`。

## 18. `new BigDecimal(0.1)` 和 `BigDecimal.valueOf(0.1)` 有什么区别？

**答** 前者精确保留传入的 `double` 实际表示的值，略大于十进制的 0.1。后者根据 `Double.toString` 返回的文本构造，在这里得到 `0.1`。若先算 `0.1 + 0.2` 再调用 `valueOf`，结果仍为 `0.30000000000000004`。

## 19. 对于 NaN、正零和负零，`double` 的 `==` 与 `Double.equals` 有什么区别？

**答** `double` 的 `==` 认为 `NaN` 和自身不相等，正零和负零相等。`Double.equals` 认为两个 `NaN` 相等，正零和负零不相等。判断某个值是否为 `NaN` 应使用 `Double.isNaN(value)`。

## 20. 自动装箱和拆箱是怎么实现的？

**答** 装箱把基本类型的值转换为对应包装类的引用，拆箱从包装对象中取出基本类型的值。以 `javac` 编译的 `Integer` 为例，`Integer a = 42;` 相当于调用 `Integer.valueOf(42)`，`int b = a;` 相当于调用 `a.intValue()`。

## 21. Integer 对象不可变，为什么还能执行 `count++`？下面输出什么？

```java
Integer count = 10;
Integer original = count;
count++;
System.out.println(original);
System.out.println(count);
```

**答** 依次输出 **10、11**。`count++` 先拆箱，执行整数加法，再把结果装箱并赋给 `count`。原对象仍然表示 10，`original` 继续引用它。

## 22. 为什么 `Integer i = 1; long n = i;` 合法，而 `Long n = 1;` 不合法？

**答** 前者允许先把 `Integer` 拆成 `int`，再拓宽为 `long`。后者需要把 `int` 先拓宽为 `long` 再装箱为 `Long`，赋值转换不支持这种组合。可以写成 `Long n = 1L;` 或 `Long n = Long.valueOf(1);`。

## 23. 同时存在 `choose(long)`、`choose(Integer)` 和 `choose(int...)`，传入 42 会调用哪个？

**答** `choose(42)` 匹配 `choose(long)`。编译器先尝试无须装拆箱的固定参数匹配，`int` 可以直接拓宽为 `long`。这一阶段找不到适用方法，才考虑装拆箱，最后考虑可变参数调用。传入 `Integer.valueOf(42)` 会匹配 `choose(Integer)`，传入 `42, 43` 会匹配 `choose(int...)`。

## 24. `Integer.valueOf(42)` 和 `new Integer(42)` 有什么区别？

**答** 在 JDK 8 中，`new Integer(42)` 每次都创建新对象。`Integer.valueOf(42)` 会复用缓存中的对象。两者保存的数值相同，使用 `equals` 比较为 `true`，用 `==` 比较这两个表达式的结果为 `false`。

## 25. Integer 的缓存范围是多少？下面四行的结果都能确定吗？

```java
Integer a = 127, b = 127;
Integer x = 128, y = 128;
System.out.println(a == b);
System.out.println(x == y);
System.out.println(x.equals(y));
System.out.println(x == 128);
```

**答** 依次为 **true、取决于缓存范围、true、true**。`Integer.valueOf(int)` 保证复用 −128 到 127 的对象，范围外也可能复用。前两行比较引用，第三行比较同类型对象的值，第四行会把 `x` 拆成 `int` 再比较。

## 26. 两个可能为空的 Integer 应该怎么比较？如果两个都为空呢？

**答** 使用 `Objects.equals(a, b)`。两个引用都为 `null` 时返回 `true`，只有一个为空时返回 `false`，均非空时按值判断。如果业务要求“两边都有值且相等”，可写成 `a != null && a.equals(b)`。

## 27. 为什么 `Integer.valueOf(42).equals(Long.valueOf(42L))` 为 false？换成 `==` 呢？

**答** `Integer.equals` 要求对方也是 `Integer`，并且数值相同。直接对声明类型分别为 `Integer` 和 `Long` 的两个变量使用 `==` 会编译失败。确认两者非空后，可以用 `a.longValue() == b.longValue()` 比较整数值。

## 28. 比较两个 int 的大小，为什么不建议直接返回 `a - b`？

**答** 相减可能溢出，导致符号反转。例如 `Integer.MAX_VALUE - Integer.MIN_VALUE` 得到 `-1`，会把较大的数误判为较小。使用 `Integer.compare(a, b)`，根据返回值为负数、零或正数判断顺序。

## 29. 包装类在哪些情况下容易触发空指针异常？

**答** 当 `Integer n = null;` 时，`int x = n;`、`n + 1`、`n++`、`n == 0`、将 `n` 传给 `int` 形参都会触发拆箱，抛出 `NullPointerException`。`n == null` 只比较引用，可以安全执行。判断正数时可以写 `n != null && n > 0`。

## 30. 三元表达式的结果明明赋给 Integer，为什么下面仍然会抛异常？

```java
Integer a = null;
Integer b = true ? a : 1;
```

**答** 两个分支分别为 `Integer` 和 `int`，这组条件表达式的类型为 `int`。选中 `a` 后，需要先拆箱，再把结果装箱赋给 `b`。拆箱时就会抛出 `NullPointerException`。若要保留空值，写 `Integer b = true ? a : Integer.valueOf(1);`。若要用 1 补缺，写 `int b = a == null ? 1 : a;`。

## 31. `Boolean enabled = null;` 时，`if (enabled)` 和 `if (Boolean.TRUE.equals(enabled))` 有什么区别？

**答** 前者需要把 `enabled` 拆箱成 `boolean`，会抛出 `NullPointerException`。后者由非空的 `Boolean.TRUE` 调用 `equals`，传入 `null` 会返回 `false`。若 `null` 表示继承上级配置，还应单独处理这个状态。

## 32. `Integer.parseInt("42")` 和 `Integer.valueOf("42")` 的区别是什么？输入带空格或超出范围会怎样？

**答** `parseInt` 返回 `int`，`valueOf(String)` 返回 `Integer`。传入 `" 42 "` 或 `"2147483648"` 时，两者都会抛出 `NumberFormatException`。允许首尾空格时先判空再 `trim()`，需要容纳更大整数时可根据范围选择 `Long.parseLong`。

## 33. `010`、`Integer.parseInt("010")` 和 `Integer.parseInt("10", 8)` 分别是多少？

**答** 依次为 **8、10、8**。源码中的整数字面量 `010` 按八进制解释。`parseInt(String)` 默认按十进制解析。`parseInt("10", 8)` 明确指定了八进制。

## 34. `Boolean.parseBoolean` 能把 `"1"` 解析为 true 吗？传入 null 会抛异常吗？

**答** 两种情况都返回 `false`。只有忽略大小写后等于 `"true"` 的字符串才返回 `true`，例如 `"TrUe"`。`" true "` 也会返回 `false`。如果非法输入必须报错，需要额外校验允许的文本。

## 35. 把 Integer 传给方法，方法里执行自增，为什么调用者看到的值没有变？

**答** Java 按值传递参数。传入 `Integer` 时，形参拿到的是引用值的副本。形参自增后指向表示新值的对象，调用者的变量仍然引用原对象。需要更新调用者的变量时，可以让方法返回新值，再由调用者接收。

## 36. 成绩录入时，分数应该用 int 还是 Integer？零分和未录入如何参与平均分计算？

**答** 录入阶段用 `Integer`，让 `null` 表示未录入，`0` 表示已录入零分。统计时先跳过 `null`，其余分数都计入人数，再用基本类型累计。例如 `89、null、0、81` 的平均分是 `170 ÷ 3 ≈ 56.67`。全部未录入时应返回“暂无成绩”，避免把缺失误报成零分。

---

[Java 总目录](../)　·　[String 字符串 →](../strings/)
