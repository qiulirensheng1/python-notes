---
layout: page
title: Java 面试题 11 · IO 流与序列化
date: 2026-12-29 00:00:00
description: 字节流与字符流、缓冲、文件读写与对象流。本专题共 36 道面试题，附答案与代码示例。
java_topic: 11
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Java IO 有哪四个常用的抽象基类？如何选择字节流或字符流？

**答** 输入和输出都从当前程序的角度判断。读取图片、压缩包或原样复制文件时用字节流。要按文本内容处理时用字符流，并在字节和字符之间转换时明确字符集。

| 数据单位 | 输入基类 | 输出基类 | 常用实现 |
|----------|----------|----------|----------|
| 字节 | `InputStream` | `OutputStream` | `FileInputStream`、`FileOutputStream` |
| 字符 | `Reader` | `Writer` | `BufferedReader`、`BufferedWriter` |

## 02. `InputStream.read()` 每次只读一个字节，为什么返回 int？下面输出什么？

```java
byte[] data = {0, (byte) 0xFF};
java.io.InputStream in = new java.io.ByteArrayInputStream(data);
System.out.println(in.read());
System.out.println(in.read());
System.out.println(in.read());
```

**答** 依次输出 **0、255、-1**。正常读取的字节值在 0 到 255 之间，`-1` 单独表示流已结束。若先强转成 `byte`，原始字节 `0xFF` 也会变成 `-1`，无法与结束标记区分。

## 03. 批量读取为什么要使用 read 返回的实际长度？最后一次读完后缓冲区中还剩什么？

```java
byte[] data = {1, 2, 3, 4};
java.io.InputStream in = new java.io.ByteArrayInputStream(data);
byte[] buffer = new byte[3];
System.out.println(in.read(buffer));
System.out.println(in.read(buffer));
System.out.println(java.util.Arrays.toString(buffer));
```

**答** 依次输出 **3、1、[4, 2, 3]**。第二次只读到了一个新字节，后两个位置还保留上次的内容。复制数据应使用 `out.write(buffer, 0, n)`，其中 `n` 是本次读取的字节数。直接写整个数组会带上旧数据。

## 04. 能否用 `available()` 取得文件总长度，或判断是否已经读到结尾？

**答** 不可靠。`available()` 估计当前无须阻塞即可读取的字节数，返回 0 时后续仍可能有数据。顺序读取应以 `read` 返回 `-1` 为结束条件。查看普通文件当前的字节大小可以用 `Files.size(path)`。

## 05. `mark` 和 `reset` 如何配合使用？下面两次读取为什么得到相同结果？

```java
java.io.InputStream in = new java.io.ByteArrayInputStream(new byte[]{10, 20, 30});
in.read();
in.mark(2);
System.out.println(in.read());
in.reset();
System.out.println(in.read());
```

**答** 依次输出 **20、20**。第一次读取跳过 10，随后 `mark` 记录下一次读取的位置。`reset` 恢复到这个标记。通用代码应先检查 `markSupported()`，部分流在超过标记的读取上限后可能无法恢复。

## 06. 加一层 BufferedInputStream 或 BufferedReader 为什么可能更快？

**答** 缓冲流会把多次小读取合并为较少的底层批量读取，后续请求可直接从缓冲区取数据。`BufferedReader` 还提供 `readLine()`。如果底层已经充分缓冲，或者调用者每次读取很大的数据块，再加一层缓冲未必能提速。

## 07. `flush()` 和 `close()` 有什么区别？下面的两次 size 分别是多少？

```java
java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
try (java.io.BufferedOutputStream out = new java.io.BufferedOutputStream(bytes, 8)) {
    out.write(65);
    System.out.println(bytes.size());
    out.flush();
    System.out.println(bytes.size());
}
```

**答** 依次输出 **0、1**。第一个字节先留在外层缓冲区，`flush()` 把它交给下游并保留继续写入的能力。`close()` 通常会刷新输出缓冲并关闭资源。`flush()` 本身不保证数据已经持久化到存储设备。

## 08. 多层包装的流应该关闭哪一层？调用者传进来的流也能随手关闭吗？

**答** 常用标准包装流在关闭时会向下关闭底层流，正常使用时关闭最外层即可。若每层构造过程都可能失败，可以通过 `try-with-resources` 分别声明，保证已创建的资源能被清理。借用调用者传入的流时，先按接口约定确定关闭责任，避免提前关闭仍需复用的底层流。

## 09. InputStreamReader 和 OutputStreamWriter 分别解决什么问题？

**答** `InputStreamReader` 按指定字符集将输入字节解码为字符，`OutputStreamWriter` 把写入的字符编码为字节。读取 UTF-8 文本时，可以写成 `new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))`，先完成解码，再提供缓冲和按行读取。

## 10. Java IO 中有哪些装饰器和适配器的例子？如何区分？

**答** `BufferedInputStream` 包装另一个 `InputStream`，保留字节输入接口并增加缓冲能力，体现装饰器模式。`InputStreamReader` 接受 `InputStream`，向调用者提供 `Reader` 接口，体现适配器模式。前者关注增加能力，后者关注改变使用接口。

## 11. 为什么 DataInputStream 必须按照写入时的类型和顺序读取？下面输出什么？

```java
java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
try (java.io.DataOutputStream out = new java.io.DataOutputStream(bytes)) {
    out.writeInt(258);
    out.writeBoolean(true);
}
System.out.println(bytes.size());
try (java.io.DataInputStream in = new java.io.DataInputStream(
        new java.io.ByteArrayInputStream(bytes.toByteArray()))) {
    System.out.println(in.readInt());
    System.out.println(in.readBoolean());
}
```

**答** 依次输出 **5、258、true**。`writeInt` 写入 4 个字节，`writeBoolean` 再写 1 个字节。读取端必须知道字段布局，顺序或类型不一致可能让后续字段错位，甚至在读出错误值时也不抛异常。

## 12. ByteArrayOutputStream 适合什么场景？为什么不适合直接接收未知大小的文件？

**答** 它把写入的字节累积在内存中，适合小型编码结果、测试数据和内存中的格式转换。数据越大，内部数组可能扩容多次，调用 `toByteArray()` 还会复制有效内容。面对未知大小的文件，应限制数据量或分块写到目标流。

## 13. 同一个字符串的 length、Unicode 码点数和 UTF-8 字节数可能都不同吗？

```java
String text = "A中\uD83D\uDE00";
System.out.println(text.length());
System.out.println(text.codePointCount(0, text.length()));
System.out.println(text.getBytes(java.nio.charset.StandardCharsets.UTF_8).length);
```

**答** 依次输出 **4、3、8**。`A` 占 1 个 UTF-8 字节，汉字“中”占 3 个，笑脸占 4 个。笑脸在 UTF-16 中需要两个代码单元，所以三个码点对应四个 `char`。字符下标不能直接当作文件中的字节偏移量。

## 14. UTF-8、UTF-16 和 GBK 有什么区别？中文字符一定占两个字节吗？

**答** UTF-8 对一个 Unicode 码点使用 1 到 4 个字节，常见汉字通常占 3 个。UTF-16 用一个或两个 16 位代码单元表示一个码点。GBK 兼容 ASCII，常见汉字通常占 2 个字节，能够表示的字符范围有限。讨论字节数前要明确编码和具体字符。

## 15. 为什么每次读取一块字节后直接 `new String(buffer, 0, n, UTF_8)`，即使指定了 UTF-8 也可能乱码？

**答** 分块边界可能恰好落在一个多字节字符中间。逐块独立解码会把前一块末尾和后一块开头当成不完整或非法序列。可在整个读取过程中复用一个 `InputStreamReader`，由它跨块维护解码状态。若只复制原文件，直接传递字节即可。

## 16. `BufferedReader.readLine()` 如何区分空行和文件结束？是否保留换行符？

```java
try (java.io.BufferedReader reader = new java.io.BufferedReader(
        new java.io.StringReader("A\r\n\nB"))) {
    for (int i = 0; i < 4; i++) {
        System.out.println("[" + reader.readLine() + "]");
    }
}
```

**答** 依次输出 **[A]、[]、[B]、[null]**。空行返回空字符串，读到末尾且没有更多字符时返回 `null`。`readLine()` 会移除行尾的 `\n`、`\r` 或 `\r\n`，最后一行没有换行符也能被读出。

## 17. 一份文本文件在本机正常，换到另一台机器就乱码，怎么排查？

**答** 先确认写入时使用的实际编码，再检查读取、后续转换和最终显示各环节的字符集。`new String(bytes)` 和 `text.getBytes()` 依赖默认字符集，在不同环境下可能产生不同结果。读写时按协议显式指定字符集。若非法字节必须报错，可配置 `CharsetDecoder` 使用 `CodingErrorAction.REPORT`。

## 18. 如何读取一个比可用内存大得多的日志文件？如果单行也非常长怎么办？

**答** 普通日志可用 `Files.newBufferedReader(path, charset)` 按行读取，一行处理完就释放对该行的引用，避免累计所有行。`readLine()` 仍需要构造完整的一行，单行过长时应改用固定大小的字符缓冲区，跨块保留必要的解析状态并限制字段长度。

## 19. File、Path 和 Files 分别负责什么？创建一个 Path 会创建文件吗？

**答** `File` 是传统的路径表示，也提供部分文件操作。`Path` 用于表达和组合路径，`Files` 提供读取、创建、复制、移动等操作。`Paths.get("report.txt")` 只构造路径，实际创建文件可调用 `Files.createFile(path)`。

## 20. `resolve`、`normalize` 和 `toRealPath` 有什么区别？下面输出什么？

```java
java.nio.file.Path base = java.nio.file.Paths.get("work");
java.nio.file.Path file = base.resolve("temp").resolve("..").resolve("result.txt");
java.nio.file.Path normalized = file.normalize();
System.out.println(normalized.equals(base.resolve("result.txt")));
System.out.println(normalized.getFileName());
```

**答** 依次输出 **true、result.txt**。`resolve` 把这里的相对路径接到基准路径后，`normalize` 按路径元素消去冗余的 `temp/..`。这两步不需要文件存在。`toRealPath()` 会访问文件系统，要求目标存在，默认解析符号链接。

## 21. 如何可靠地创建多级目录？为什么不先判断文件存在再决定是否创建？

**答** 创建多级目录可用 `Files.createDirectories(dir)`。目标已经是目录时也能正常返回。检查存在与实际创建之间，文件系统状态可能发生变化。如果要求新文件不能覆盖旧文件，直接调用 `Files.createFile(path)` 并处理 `FileAlreadyExistsException`。

## 22. 需要复制大文件或跳过固定长度的数据时，哪些操作容易出错？

**答** 不需要改变内容时可以使用 `Files.copy`。手动复制时应按实际读取长度写入，避免一次性加载整个文件。`skip(n)` 可能只跳过部分字节，甚至返回 0。需要精确跳过时，可循环累计已跳过的数量，遇到 0 再尝试读取一个字节，确认结束或继续推进。

## 23. 什么是 Java 对象序列化和反序列化？默认会保存哪些内容？

**答** 序列化把对象状态及其可到达的相关对象写成字节序列，反序列化根据这些字节重建对象及引用关系。Java 原生对象流通常使用 `ObjectOutputStream.writeObject` 和 `ObjectInputStream.readObject`。默认机制保存可序列化类中非 `static`、非 `transient` 的实例字段，方法实现不随对象写入。

## 24. Serializable 为什么没有方法？只给最外层类实现这个接口就够了吗？

**答** `Serializable` 是标记接口，表示该类允许采用 Java 对象序列化机制。默认序列化会沿需要保存的引用继续处理。即使根对象实现了接口，若某个实际引用的对象不可序列化，仍可能抛出 `NotSerializableException`。可以排除无须保存的字段，或改存能重建状态的必要数据。

## 25. serialVersionUID 有什么作用？没有显式声明会怎样？

**答** 它用于反序列化时检查发送端与接收端类版本的兼容性。普通可序列化类未声明时，会按类结构等信息计算默认值，某些代码变更会使其改变。常见写法是 `private static final long serialVersionUID = 1L;`。流中版本号与本地版本号不符时，通常抛出 `InvalidClassException`。

## 26. 只要保持 serialVersionUID 一致，新旧版本就一定能互相读取吗？

**答** 不能保证。版本号相同只通过了其中一项检查。默认反序列化读取旧数据时，新增加的实例字段通常取类型默认值，旧数据中已删除的字段通常被忽略。把同名字段从 `int` 改为 `long` 等不兼容变更，仍可能导致读取失败。

## 27. `transient` 和 `static` 字段为什么都不参与默认序列化？两者有什么区别？

**答** `transient` 用来排除某个实例字段，例如可重新计算的缓存。默认恢复时，该字段取类型默认值。`static` 字段属于类，读取对象时看到的是当前类的静态状态。自定义 `writeObject` 仍可主动写入相关值，因此不能仅凭 `transient` 判断某个值永远不会写入。

## 28. 反序列化后，普通字段、transient 字段和 static 字段分别是什么值？

```java
class Demo {
    static class Result implements java.io.Serializable {
        private static final long serialVersionUID = 1L;
        int score = 88;
        transient int cached = 99;
        static int version = 1;
    }

    public static void main(String[] args) throws Exception {
        java.io.ByteArrayOutputStream data = new java.io.ByteArrayOutputStream();
        try (java.io.ObjectOutputStream out = new java.io.ObjectOutputStream(data)) {
            out.writeObject(new Result());
        }
        Result.version = 2;
        try (java.io.ObjectInputStream in = new java.io.ObjectInputStream(
                new java.io.ByteArrayInputStream(data.toByteArray()))) {
            Result copy = (Result) in.readObject();
            System.out.println(copy.score);
            System.out.println(copy.cached);
            System.out.println(Result.version);
        }
    }
}
```

**答** 依次输出 **88、0、2**。`score` 被保存并恢复。`cached` 未写入，反序列化时也没有执行该类的字段初始化表达式。`version` 读取当前类的静态值，反序列化不会把它回滚为 1。

## 29. 反序列化时会调用构造方法吗？如果父类没有实现 Serializable 呢？

**答** 对采用普通 `Serializable` 机制的类，反序列化会跳过可序列化类的构造方法和实例初始化代码，调用继承链中第一个不可序列化父类的可访问无参构造方法。缺少该构造方法时可能抛出 `InvalidClassException`。这个父类自身的实例字段不会由默认序列化机制自动恢复。

## 30. 对象有循环引用或多个字段指向同一个对象，序列化会反复写入吗？

**答** 标准对象流会为已写入的对象分配引用标识。后续再次遇到同一实例时，可写入已有标识。这样既能处理环形引用，也能让反序列化得到的多个字段继续指向同一个重建对象。两个内容相同但引用不同的对象通常仍会分别写入。

## 31. 同一个对象修改后再次写入同一对象流，第二次读取能看到新值吗？

```java
java.io.ByteArrayOutputStream data = new java.io.ByteArrayOutputStream();
try (java.io.ObjectOutputStream out = new java.io.ObjectOutputStream(data)) {
    int[] value = {1};
    out.writeObject(value);
    value[0] = 2;
    out.writeObject(value);
    out.reset();
    out.writeObject(value);
}
try (java.io.ObjectInputStream in = new java.io.ObjectInputStream(
        new java.io.ByteArrayInputStream(data.toByteArray()))) {
    int[] first = (int[]) in.readObject();
    int[] second = (int[]) in.readObject();
    int[] third = (int[]) in.readObject();
    System.out.println(first == second);
    System.out.println(second[0]);
    System.out.println(third[0]);
}
```

**答** 依次输出 **true、1、2**。第二次 `writeObject` 写入已有对象的引用，读回的前两个数组是同一实例。调用 `reset()` 后，输出流清除已写对象的记录，第三次写入才会保存修改后的数组内容。

## 32. 如何自定义 Serializable 对象的读写逻辑？

**答** 在类中按约定声明 `private void writeObject(ObjectOutputStream out) throws IOException` 和 `private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException`。若要保留默认字段处理，分别调用 `defaultWriteObject()` 和 `defaultReadObject()`。额外写入的内容需要按相同顺序和类型读回。

## 33. Externalizable 和 Serializable 有什么区别？

**答** `Externalizable` 继承 `Serializable`，要求实现 `writeExternal` 和 `readExternal`，字段存储格式和父类状态都由实现者负责。恢复对象时先调用公开的无参构造方法，再调用 `readExternal`。普通 `Serializable` 提供默认字段读写机制，通常需要的手写代码更少。

## 34. 为什么向同一文件追加对象时，多次创建 ObjectOutputStream 可能导致读取失败？

**答** 每次创建标准 `ObjectOutputStream` 都会写入对象流头。把多个流直接拼在一起，单个 `ObjectInputStream` 读取后续对象时可能遇到意外的流头并抛出 `StreamCorruptedException`。一次连续写入可复用同一输出流。需要分段保存时，可为每段记录长度并独立读取。

## 35. Java 原生序列化和 JSON 序列化该怎么选？

**答** Java 对象流能保留类型描述和共享引用等信息，读取端需要具备兼容的 Java 类。JSON 使用通用文本结构，适合跨语言接口，但需要约定字段、日期和数值格式，默认也不表达对象身份。对外传输通常优先选择有明确数据契约的格式。

## 36. 为什么读回对象后还要校验字段？能否直接反序列化外部传入的任意对象流？

**答** 普通 `Serializable` 对象恢复时会跳过本类构造方法，原本写在构造方法中的取值检查也会被跳过。读取可信旧数据时，应核对必填字段、范围和关联约束，必要时抛出 `InvalidObjectException`。外部不可信数据不应直接交给 `ObjectInputStream`，因为读取过程中就可能执行对象定义的恢复逻辑，事后校验已经太晚。

---

[← Java 8 特性与函数式编程](../java8/)　·　[Java 总目录](../)　·　[常用 API 与特殊语法 →](../apis/)
