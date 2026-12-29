---
layout: page
title: Java 面试题 02 · String 字符串
date: 2026-12-29 00:00:00
description: 不可变性、常量池、字符串拼接与编码。本专题共 36 道面试题，附答案与代码示例。
java_topic: 2
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. String、StringBuilder 和 StringBuffer 有什么区别？实际开发中怎么选？

**答** 先看内容是否需要反复修改，再看是否有多个线程同时修改同一个对象。

| 类型 | 内容是否可变 | 线程安全性 | 常见场景 |
|------|--------------|------------|----------|
| `String` | 不可变 | 可以安全共享已有字符串 | 姓名、编号、方法参数、少量拼接 |
| `StringBuilder` | 可变 | 不保证线程安全 | 方法内部循环拼接、组装长文本 |
| `StringBuffer` | 可变 | 常用读写方法带同步 | 多个线程需要操作同一个可变字符序列 |

`StringBuffer` 的单个方法带同步，也不能保证“先判断长度，再追加内容”这两个操作合在一起具有原子性。

## 02. String 为什么设计成不可变对象？只给类加 final 就够了吗？

**答** 不可变使多个调用方可以安全地共享同一份文本，也让字符串可以驻留并缓存哈希值。`final` 修饰类只能阻止继承，修饰数组字段只能阻止引用重新赋值。`String` 还把内部存储设为私有，避免向外部暴露可修改的数组，并且不提供原地修改文本内容的方法。

## 03. 用 char 数组创建 String 后，修改原数组或 `toCharArray()` 返回的数组会影响字符串吗？

```java
char[] source = {'J', 'a', 'v', 'a'};
String text = new String(source);
source[0] = 'L';
char[] copy = text.toCharArray();
copy[1] = 'o';
System.out.println(source);
System.out.println(text);
System.out.println(copy);
```

**答** 不会。依次输出 **Lava、Java、Jova**。`String(char[])` 在构造时复制字符内容，`toCharArray()` 也返回独立数组。修改任意一个外部数组都不会改变 `text`。

## 04. JDK 8 和 JDK 9 的 String 底层存储有什么区别？为什么要改？

**答** JDK 8 使用 `char[]`，每个 UTF-16 代码单元占两个字节。JDK 9 引入[紧凑字符串](https://docs.oracle.com/en/java/javase/17/vm/java-hotspot-virtual-machine-performance-enhancements.html)，使用 `byte[]` 和编码标记。默认开启时，如果整个字符串都能用 Latin-1 表示，每个字符只需一个字节，否则整串采用 UTF-16 存储。这样可以减少大量英文、数字文本的存储开销。`length()` 的计数规则保持不变。

## 05. String 不可变，为什么 `s += "!"` 能改变输出？下面三行分别输出什么？

```java
String s = "Java";
String original = s;
s.replace('J', 'L');
System.out.println(s);
s += "!";
System.out.println(s);
System.out.println(original);
```

**答** 依次输出 **Java、Java!、Java**。`replace` 返回的 `"Lava"` 没有被接收。`s += "!"` 会把拼接结果重新赋给变量 `s`，而 `original` 仍然指向原来的字符串。

## 06. String 的 `==` 和 `equals` 有什么区别？下面代码输出什么？

```java
String a = "java";
String b = "java";
String c = new String("java");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
```

**答** 依次输出 **true、false、true**。`==` 判断两个引用是否指向同一个对象。`a` 和 `b` 引用同一个字符串字面量，`c` 引用显式创建的新对象。`String.equals` 比较字符串的内容，区分大小写。

## 07. 两个字符串都可能为 null 时，怎么比较内容？如何判断某个状态是否为 `"OK"`？

**答** 用 `java.util.Objects.equals(a, b)`。两者都为 `null` 时返回 `true`，只有一方为 `null` 时返回 `false`，两者均非空时按内容比较。判断固定状态可写 `"OK".equals(status)`，这样即使 `status` 为 `null` 也不会抛异常。

## 08. 两个 StringBuilder 内容相同，`equals` 会返回 true 吗？怎样和 String 比较内容？

```java
StringBuilder a = new StringBuilder("Java");
StringBuilder b = new StringBuilder("Java");
System.out.println(a.equals(b));
System.out.println("Java".equals(a));
System.out.println("Java".contentEquals(a));
```

**答** 依次输出 **false、false、true**。`StringBuilder` 沿用 `Object.equals` 的引用比较。`String.equals` 要求对方也是 `String`。`contentEquals` 可以直接比较 `CharSequence` 的字符内容。两个构建器之间也可以写 `a.toString().contentEquals(b)`。

## 09. String 的 `compareTo` 如何比较大小？为什么 `"10".compareTo("2")` 小于 0？

**答** `compareTo` 按 UTF-16 代码单元依次比较，遇到第一对不同的值就返回两者之差。如果一个字符串是另一个的前缀，则返回长度之差。`'1' - '2'` 为 `-1`，所以 `"10"` 排在 `"2"` 前面。若业务要求按整数大小排序，应先把合法数字文本解析为合适的数值类型。

## 10. String 为什么可以缓存 hashCode？哈希值相同就说明内容相同吗？

```java
String a = "Aa";
String b = "BB";
System.out.println(a.hashCode());
System.out.println(b.hashCode());
System.out.println(a.equals(b));
```

**答** 依次输出 **2112、2112、false**。字符串创建后内容稳定，计算过的哈希值可以复用。`String` 从 0 开始，依次按 `h = 31 * h + 当前字符值` 计算哈希。这里 `65 × 31 + 97` 和 `66 × 31 + 66` 都等于 2112。内容相同必然有相同哈希值，反过来不能成立。

## 11. 字符串常量池有什么作用？运行时生成的相同文本也会自动共用一个对象吗？

**答** 字符串常量池让相同文本可以共享一个规范引用。字符串字面量和结果为字符串的编译期常量表达式会自动驻留，例如 `"ja" + "va"` 和 `"java"` 引用同一个对象。运行时生成的文本即使内容相同，也不能据此认定引用相同。

## 12. 执行 `String s = new String("abc");` 到底创建了几个 String 对象？

**答** 每次执行 `new` 都会创建一个新的 `String` 对象。若池中已经有 `"abc"`，这次只新增一个。如果把首次准备这个字面量时创建的池中对象也算进去，则一共涉及两个。不要默认字面量一定在执行这一行时才创建。JDK 8 和 JDK 17 的 `String(String)` 构造方法可以共享原字符串的底层数组。

## 13. `intern()` 返回什么？调用后会自动改变原变量的引用吗？

```java
String pooled = "Java";
String text = new String("Java");
text.intern();
System.out.println(text == pooled);
String canonical = text.intern();
System.out.println(canonical == pooled);
System.out.println(text == canonical);
```

**答** 依次输出 **false、true、false**。[`intern()`](https://docs.oracle.com/javase/8/docs/api/java/lang/String.html#intern--) 返回池中与当前字符串内容相等的规范引用。如果池中还没有相同内容，就把当前字符串加入池并返回它。单独调用不会重新赋值给 `text`，需要使用返回值。

## 14. final 修饰的字符串参与拼接，一定会在编译期合并吗？

```java
String part = "ja";
final String fixed = "ja";
final String created = new String("ja");
System.out.println("java" == ("ja" + "va"));
System.out.println("java" == (part + "va"));
System.out.println("java" == (fixed + "va"));
System.out.println("java" == (created + "va"));
```

**答** 依次输出 **true、false、true、false**。`fixed` 是由常量表达式初始化的 `final String`，可以参与编译期常量折叠。`part` 不是常量变量，`created` 虽然带 `final`，但构造器调用不属于常量表达式。这两次拼接都在运行时产生新字符串。

## 15. 字符串、字符和数字混合使用 `+`，下面四行分别输出什么？

```java
System.out.println(1 + 2 + "3");
System.out.println("1" + 2 + 3);
System.out.println("1" + (2 + 3));
System.out.println('A' + 1 + "B");
```

**答** 依次输出 **33、123、15、66B**。`+` 按从左到右结合，每一步根据当时的操作数类型决定做数值加法还是字符串拼接。最后一行的 `'A'` 是 `char`，先与 1 相加得到整数 66，再和 `"B"` 拼接。

## 16. Java 编译器会把所有字符串 `+` 拼接都转换为 StringBuilder 吗？

**答** 不会。[字符串常量表达式](https://docs.oracle.com/javase/specs/jls/se8/html/jls-15.html#jls-15.18.1)可以在编译期直接合并。对于运行时拼接，JDK 8 的 `javac` 通常生成 `StringBuilder.append` 和 `toString` 调用。JDK 9 起，面向新版目标编译时，`javac` 通常通过 `invokedynamic` 调用字符串拼接逻辑。具体生成什么代码还取决于编译器和目标版本。

## 17. 为什么在循环中反复用 `s += part` 可能很慢？怎样改写？

**答** 每轮都需要把已有内容和新片段组成一个结果。若每次追加固定长度的文本，累计复制量可能随循环次数呈平方增长。可以在循环外创建一个 `StringBuilder`，每轮调用 `append(part)`，循环结束后调用一次 `toString()`。已知总长度时还可以预设容量，减少扩容。

## 18. StringBuilder 的 `length()` 和 `capacity()` 有什么区别？JDK 8 下这段代码输出什么？

```java
StringBuilder builder = new StringBuilder();
System.out.println(builder.length());
System.out.println(builder.capacity());
builder.append("12345678901234567");
System.out.println(builder.length());
System.out.println(builder.capacity());
```

**答** 在 JDK 8 下依次输出 **0、16、17、34**。`length()` 是已写入的 UTF-16 代码单元数，`capacity()` 是当前无须扩容就能容纳的数量。无参构造的初始容量为 16。正常范围内扩容时，在 `旧容量 × 2 + 2` 和本次所需的最小容量中取较大值。

## 19. 对 StringBuilder 调用 `toString()` 后，继续修改构建器会影响之前的结果吗？

```java
StringBuilder builder = new StringBuilder("Java");
String saved = builder.toString();
builder.append(" 8");
System.out.println(saved);
System.out.println(builder);
builder.setLength(0);
System.out.println(saved);
```

**答** 不会。依次输出 **Java、Java 8、Java**。`toString()` 得到的是调用那一刻的字符串内容。后续追加、删除或清空构建器都不会影响已经返回的 `String`。

## 20. `+` 和 `concat()` 有什么区别？拼接空字符串或 null 会怎样？

**答** `+` 可以把字符串与数字、对象等拼接。`concat` 的参数类型是 `String`。假设 `String s = "Java";`、`String suffix = null;`，那么 `s + suffix` 得到 `"Javanull"`，`s.concat(suffix)` 会抛出 `NullPointerException`。当参数为空字符串时，`s.concat("")` 直接返回 `s` 本身。

## 21. `String.valueOf(null)` 一定返回字符串 `"null"` 吗？它与 `obj.toString()` 有什么区别？

**答** 不一定。若 `Object obj = null;`，`String.valueOf(obj)` 调用 `valueOf(Object)`，结果为 `"null"`，而 `obj.toString()` 会抛出 `NullPointerException`。直接写 `String.valueOf(null)` 时，编译器会选择参数类型更具体的 `valueOf(char[])`。这个重载收到 `null` 会抛出 `NullPointerException`，收到长度为 0 的字符数组才会返回 `""`。

## 22. `null`、`""` 和 `" "` 有什么区别？`isEmpty()` 和 `isBlank()` 分别判断什么？

**答** `null` 表示没有引用字符串对象。`""` 长度为 0，`" "` 长度为 1。`isEmpty()` 只判断长度是否为 0。JDK 11 新增的 [`isBlank()`](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#isBlank()) 对空字符串或全部由 `Character.isWhitespace` 认定的空白码点组成的字符串返回 `true`。若允许空引用，JDK 11 起可用 `s == null || s.isBlank()`。

## 23. `trim()` 和 `strip()` 有什么区别？能去掉全角空格吗？

**答** `trim()` 去掉两端编码值小于等于 U+0020 的字符。JDK 11 新增的 `strip()` 根据 `Character.isWhitespace` 判断首尾空白。对于 `"\u3000Java\u3000"`，`trim()` 会保留两个全角空格，`strip()` 得到 `"Java"`。两者都不会删除字符串中间的空格。

## 24. `substring(begin, end)` 包含结束位置吗？每次调用都会创建新对象吗？

**答** 截取范围是左闭右开，包含 `begin`，不包含 `end`。例如 `"Spring".substring(1, 4)` 得到 `"pri"`。在 JDK 8 和 JDK 17 中，`s.substring(0, s.length())` 直接返回原对象，截取非空且小于原串的区间时会复制所需内容。判断结果是否符合预期应比较内容。

## 25. 为什么 `split(".")` 拆不开版本号？下面三行分别输出什么？

```java
String version = "1.8.";
System.out.println(version.split(".").length);
System.out.println(java.util.Arrays.toString(version.split("\\.")));
System.out.println(java.util.Arrays.toString(version.split("\\.", -1)));
```

**答** 依次输出 **`0`、`[1, 8]`、`[1, 8, ]`**。`split` 的参数是正则表达式。点号默认可以匹配除行终止符以外的任意字符，本例中每个字符都被当作分隔符，末尾的空串又被默认丢弃。匹配字面量点号要写 `"\\."`，传入 `-1` 可以保留最后一个空字段。

## 26. `split(regex, limit)` 的第二个参数为正数、零、负数时有什么区别？

**答** 以字符串 `"a,b,,"` 为例，区别在于最多拆几次，以及是否保留末尾空串。

| 调用 | 结果 | 原因 |
|------|------|------|
| `split(",", 2)` | `["a", "b,,"]` | 正数限制结果个数，最多拆 `limit - 1` 次 |
| `split(",", 0)` | `["a", "b"]` | 不限制拆分次数，去掉末尾空串，等同于 `split(",")` |
| `split(",", -1)` | `["a", "b", "", ""]` | 不限制拆分次数，保留末尾空串 |

## 27. `replace` 只替换第一次出现的内容吗？它与 `replaceAll`、`replaceFirst` 有什么区别？

```java
String text = "a.b.c";
System.out.println(text.replace(".", "-"));
System.out.println(text.replaceAll(".", "-"));
System.out.println(text.replaceFirst("\\.", "-"));
```

**答** 依次输出 **`a-b-c`、`-----`、`a-b.c`**。`replace` 按字面内容替换所有匹配项。`replaceAll` 按正则表达式替换全部匹配项。`replaceFirst` 只替换正则表达式匹配到的第一处。

## 28. 分隔符或替换文本来自用户输入，里面有 `.`、`$` 或反斜杠，怎样避免被当作特殊符号？

**答** 按普通文本替换时直接使用 `text.replace(target, replacement)`。调用 `split` 时，可用 `java.util.regex.Pattern.quote(separator)` 让分隔符按字面量匹配。必须使用 `replaceAll` 时，用 `java.util.regex.Matcher.quoteReplacement(replacement)` 处理替换文本，避免 `$` 和反斜杠被当成分组引用或转义符。

## 29. `contains`、`matches` 和 `Matcher.find()` 分别适合什么场景？

```java
String order = "ID-2025";
System.out.println(order.contains("2025"));
System.out.println(order.matches("\\d+"));
System.out.println(java.util.regex.Pattern.compile("\\d+").matcher(order).find());
```

**答** 依次输出 **true、false、true**。`contains` 查找字面子串。`matches` 要求整段输入符合正则表达式，`"ID-2025"` 含有非数字字符。`find()` 只要找到一段匹配内容就返回 `true`，这里能找到 `"2025"`。

## 30. `String.join` 如何避免末尾多出一个分隔符？元素为 null 时会自动跳过吗？

**答** `String.join` 只在相邻元素之间插入分隔符。`String.join("/", "Java", "String", "API")` 得到 `"Java/String/API"`。单个元素为 `null` 时会写入文本 `"null"`，例如 `String.join("/", "A", null, "B")` 得到 `"A/null/B"`。若要求忽略缺失值，要先排除这些元素。

## 31. `length()`、`codePointCount()` 和 UTF-8 编码后的字节数为什么可能不同？

```java
String text = "A中\uD83D\uDE00";
System.out.println(text.length());
System.out.println(text.codePointCount(0, text.length()));
System.out.println(text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length);
```

**答** 依次输出 **4、3、8**。字母 A 和汉字“中”各占一个 UTF-16 代码单元，笑脸占两个，所以 `length()` 为 4。三个符号共对应三个 Unicode 码点。按 UTF-8 编码时，三者分别占 1、3、4 个字节。

## 32. 如何截取前两个 Unicode 码点，避免把一个表情符号截成两半？

```java
String text = "A\uD83D\uDE00B";
int end = text.offsetByCodePoints(0, 2);
System.out.println(end);
System.out.println(text.substring(0, end));
```

**答** 依次输出 **3、A😀**。`substring` 的下标按 UTF-16 代码单元计算，直接截到下标 2 会把笑脸的代理项对拆开。`offsetByCodePoints` 先找到两个码点之后的边界。如果输入长度不确定，先确认码点数足够。由多个码点组合的表情还需要按字素簇处理。

## 33. String 与 byte 数组相互转换时为什么会乱码？怎样保证中文正确往返？

**答** 常见原因是编码与解码使用了不同的字符集，同一组字节就可能被解释成别的字符。双方约定 UTF-8 时，先导入 `java.nio.charset.StandardCharsets`，用 `byte[] bytes = text.getBytes(StandardCharsets.UTF_8);` 编码，再用 `new String(bytes, StandardCharsets.UTF_8)` 解码。读取已有文件时应按文件实际使用的字符集解码。

## 34. 两个字符串看起来都是 é，为什么 `equals` 可能为 false？怎样处理？

```java
String a = "\u00E9";
String b = "e\u0301";
System.out.println(a.equals(b));
String normalized = java.text.Normalizer.normalize(b, java.text.Normalizer.Form.NFC);
System.out.println(a.equals(normalized));
```

**答** 依次输出 **false、true**。第一个字符串使用单个预组字符，第二个使用字母 e 和组合重音符。`equals` 逐个比较 UTF-16 代码单元，不会自动执行 Unicode 规范化。若业务要求把这两种写法视为相同文本，可以先把两边都规范化为 NFC 再比较。

## 35. 为什么同一段 `toLowerCase()` 代码在不同地区的机器上可能得到不同结果？

**答** 无参 `toLowerCase()` 使用默认地区设置。例如在土耳其语环境中，大写 `I` 转小写会得到不带点的 `ı`，所以 `"TITLE"` 可能变成 `"tıtle"`。处理协议字段、固定命令等与自然语言无关的标识符时，可显式调用 `text.toLowerCase(java.util.Locale.ROOT)`。

## 36. 解析 `key=value` 时，值中也可能包含等号，还允许空值，怎样区分空值和缺少等号？

```java
String[] lines = {"token=a=b", "token=", "token"};
for (String line : lines) {
    int pos = line.indexOf('=');
    if (pos < 0) {
        System.out.println("缺少等号");
        continue;
    }
    String key = line.substring(0, pos);
    String value = line.substring(pos + 1);
    System.out.println(key + " -> [" + value + "]");
}
```

**答** 依次输出 **`token -> [a=b]`、`token -> []`、`缺少等号`**。只查找第一个等号，后面的内容整个作为值。等号在末尾时，`substring` 返回空字符串。找不到等号时，`indexOf` 返回 `-1`。也可以用 `line.split("=", 2)`，再检查结果数组的长度。

---

[← 基本数据类型与包装类](../primitives/)　·　[Java 总目录](../)　·　[面向对象与多态 →](../polymorphism/)
