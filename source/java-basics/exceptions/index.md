---
layout: page
title: Java 面试题 09 · 异常处理
date: 2026-12-29 00:00:00
description: 异常传播、资源关闭、异常链与业务异常。本专题共 36 道面试题，附答案与代码示例。
java_topic: 9
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Java 的异常体系是怎样的？`catch (Exception e)` 能捕获所有异常情况吗？

**答** `Throwable` 是所有可抛出对象的共同父类。它的两个主要分支是 `Error` 和 `Exception`。`catch (Exception e)` 可以捕获 `Exception` 及其子类，不能捕获 `Error`。

| 类型 | 常见例子 | 编译器是否强制捕获或声明 |
|------|----------|--------------------------|
| `Error` 及其子类 | `AssertionError` | 否 |
| `RuntimeException` 及其子类 | `NullPointerException` | 否 |
| 其他受检异常 | `IOException`、`SQLException` | 是 |

## 02. 受检异常和非受检异常有什么区别？受检异常只在编译时发生吗？

**答** 两者都可能在程序运行时抛出。“受检”指编译器会检查处理责任。方法可能抛出受检异常时，必须在本方法内捕获，或通过 `throws` 声明允许它向外传播。`RuntimeException`、`Error` 及其子类属于非受检异常。

## 03. 既然可以捕获 Error，为什么业务代码通常不写 `catch (Throwable t)`？

**答** 捕获范围过大，可能把严重错误和普通输入错误放在一起处理，导致程序在状态不可靠时继续执行。一般只捕获当前代码能处理的类型。即使在统一记录失败的边界捕获了 `Throwable`，也应考虑哪些错误必须继续向外传播。

## 04. 常见的 RuntimeException 有哪些？排查时先看哪里？

**答** `NullPointerException` 先查看哪个引用为空，`IndexOutOfBoundsException` 检查下标和实际长度，`NumberFormatException` 检查文本格式与数值范围，`ClassCastException` 核对对象的实际类型。`IllegalArgumentException` 通常表示参数不符合约定，`IllegalStateException` 常表示当前状态不允许执行该操作。

## 05. `throw` 和 `throws` 分别有什么作用？声明了 `throws` 就一定会抛异常吗？

**答** `throw` 是执行语句，例如 `throw new IllegalArgumentException("数量必须为正");`。`throws` 写在方法声明中，例如 `void load() throws IOException`，说明方法允许哪些异常向外传播。声明本身不会创建或抛出异常。

## 06. 执行 `throw null;` 会发生什么？

**答** 这条语句可以编译。执行时没有可供抛出的异常对象，Java 会抛出 `NullPointerException`。捕获方接收到的是异常对象，不会收到一个值为 `null` 的异常参数。

## 07. 多个 catch 按什么顺序匹配？为什么子类异常要放在父类前面？

**答** Java 根据实际抛出的异常类型，从上到下选择第一个匹配的 `catch`。如果先捕获 `Exception`，后面的 `catch (IOException e)` 就永远无法进入，编译会失败。将具体异常放在前面，可以给不同错误安排不同处理方式。

## 08. 什么时候可以用一个 catch 捕获多种异常？有哪些限制？

**答** 多种异常的处理逻辑相同时，可以写 `catch (IOException | SQLException e)`。各候选类型之间不能有子类和父类关系，例如 `IOException | FileNotFoundException` 无法编译。多重捕获的异常参数也不能重新赋值。

## 09. 捕获异常后，执行流程会回到出错语句的下一行吗？

```java
try {
    System.out.println("A");
    Integer.parseInt("x");
    System.out.println("B");
} catch (NumberFormatException e) {
    System.out.println("C");
} finally {
    System.out.println("D");
}
System.out.println("E");
```

**答** 依次输出 **A、C、D、E**。解析失败后，当前 `try` 块剩余的语句被跳过。匹配的 `catch` 正常结束，再执行 `finally` 和整个结构之后的代码。

## 10. 一个 catch 中抛出的新异常会被同一组的下一个 catch 捕获吗？

```java
try {
    try {
        Integer.parseInt("x");
    } catch (NumberFormatException e) {
        System.out.println("first");
        throw new IllegalStateException(e);
    } catch (IllegalStateException e) {
        System.out.println("second");
    }
} catch (IllegalStateException e) {
    System.out.println("outer");
}
```

**答** 依次输出 **first、outer**。同一组 `catch` 只处理对应 `try` 块中传出的异常。第一个 `catch` 抛出的新异常向外层传播，第二个 `catch` 不会参与匹配。

## 11. 方法没有捕获异常时，异常是怎样传播给调用者的？

**答** 当前方法会异常结束，控制权沿调用链向外转移，依次执行离开各层时需要执行的 `finally` 和资源关闭操作。若清理过程没有改变原来的异常，直到遇到匹配的 `catch` 才开始处理。调用者也不会从失败方法内部的出错位置继续执行。

## 12. 重写方法时，子类可以新增或扩大父类声明的异常范围吗？

**答** 对受检异常，子类可以不声明、声明相同类型或更具体的子类型。父类声明 `throws IOException` 时，子类可以声明 `throws FileNotFoundException`，不能扩大为 `throws Exception`。非受检异常不受这条限制。

## 13. try 后必须有 catch 吗？什么时候只写 try 和 finally？

**答** 普通 `try` 至少要有 `catch` 或 `finally`。当前方法只负责清理、交由调用者处理错误时，可以写 `try … finally`。带资源声明的 `try-with-resources` 允许省略两者，仍要处理或声明可能传播的受检异常。

## 14. try 中已经 return，finally 还会执行吗？下面返回多少？

```java
class Sample {
    int read() {
        int value = 1;
        try {
            return value;
        } finally {
            value = 2;
            System.out.println("cleanup");
        }
    }
}
System.out.println(new Sample().read());
```

**答** 依次输出 **cleanup、1**。`return value` 先计算并保存返回值 1。`finally` 在方法真正返回前执行，将局部变量改为 2，但已保存的整数值不受影响。

## 15. 返回对象引用时，finally 修改对象内容和给变量重新赋值有什么区别？

```java
class Sample {
    StringBuilder read() {
        StringBuilder text = new StringBuilder("A");
        try {
            return text;
        } finally {
            text.append("B");
            text = new StringBuilder("C");
        }
    }
}
System.out.println(new Sample().read());
```

**答** 输出 **AB**。保存的返回值是原对象的引用。`append` 改变了该对象的内容，调用者可以看到变化。给局部变量重新赋值只改变该变量指向的对象，不会替换已保存的返回引用。

## 16. 为什么不建议在 finally 中写 return？下面的异常能传给调用者吗？

```java
class Sample {
    int read() {
        try {
            throw new IllegalStateException("failed");
        } finally {
            return 7;
        }
    }
}
System.out.println(new Sample().read());
```

**答** 输出 **7**。`finally` 中的 `return` 替换了原本要向外传播的异常，调用者只得到 7。同样的写法也会覆盖 `try` 或 `catch` 中准备返回的结果。

## 17. try 和普通 finally 各抛出一个异常，调用者会收到哪个？

```java
try {
    try {
        throw new IllegalArgumentException("work");
    } finally {
        throw new IllegalStateException("close");
    }
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
    System.out.println(e.getSuppressed().length);
}
```

**答** 依次输出 **close、0**。普通 `finally` 抛出的新异常会覆盖先前的异常，语言不会自动把先前的异常加入 `getSuppressed()`。处理可关闭资源时可以使用 `try-with-resources` 避免丢失原始失败。

## 18. finally 在哪些情况下可能不执行？

**答** 执行流程尚未离开 `try` 时，例如方法一直阻塞或陷入无限循环，`finally` 就没有机会执行。进程被强制结束或 `System.exit` 成功终止程序时，也不能依赖 `finally` 完成清理。正常离开时的 `return`、`break`、`continue` 都不会直接跳过它。

## 19. try-with-resources 解决了手写 finally 的哪些问题？

**答** 把资源声明在 `try (...)` 中，退出该结构时会依次关闭已成功初始化的非空资源。即使主体抛错或某次关闭失败，其他需要关闭的资源也会继续尝试关闭。主体和关闭操作同时出错时，还能保留次要异常。

## 20. AutoCloseable 和 Closeable 有什么区别？

**答** `Closeable` 继承 `AutoCloseable`。`AutoCloseable.close()` 可以声明抛出 `Exception`，接口没有强制重复关闭必须无副作用。`Closeable.close()` 将受检异常收窄为 `IOException`，并要求重复关闭已关闭的资源不产生作用。两者都可用于 `try-with-resources`。

## 21. 已有的资源变量能直接写成 `try (resource)` 吗？

**答** Java 9 起可以直接使用已经明确赋值、且为 `final` 或实际未再赋值的资源变量。Java 8 中需要在括号内声明资源，例如 `try (InputStream in = resource)`。两种写法都会关闭所引用的资源，使用前应先确认调用方是否把关闭责任交给了本方法。

## 22. 声明多个资源时，初始化、关闭以及外层 finally 的顺序是什么？

```java
class Resource implements AutoCloseable {
    String name;
    Resource(String name) {
        this.name = name;
        System.out.println("open-" + name);
    }
    public void close() {
        System.out.println("close-" + name);
    }
}
try (Resource a = new Resource("A"); Resource b = new Resource("B")) {
    System.out.println("work");
} finally {
    System.out.println("finally");
}
```

**答** 依次输出 **open-A、open-B、work、close-B、close-A、finally**。资源按声明顺序初始化，按相反顺序关闭，关闭过程结束后再进入这个结构的 `finally`。

## 23. 第二个资源构造失败时，第一个资源还会关闭吗？

```java
class Resource implements AutoCloseable {
    Resource(boolean fail) {
        if (fail) {
            throw new IllegalStateException("open-B");
        }
    }
    public void close() {
        System.out.println("close-A");
    }
}
try (Resource a = new Resource(false); Resource b = new Resource(true)) {
    System.out.println("work");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
```

**答** 依次输出 **close-A、open-B**。第一个资源已经成功创建，会在进入 `catch` 前关闭。第二个资源没有完成初始化，不会被自动调用 `close()`。构造器内部已申请但尚未交出的资源，需要由构造器自己处理失败时的清理。

## 24. 主体和 close 同时失败时，怎样取到两条错误信息？

```java
class Resource implements AutoCloseable {
    public void close() {
        throw new IllegalStateException("close");
    }
}
try (Resource r = new Resource()) {
    throw new IllegalArgumentException("work");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
    System.out.println(e.getSuppressed()[0].getMessage());
}
```

**答** 依次输出 **work、close**。主体异常作为主异常传播，关闭异常作为被抑制的异常附着在主异常上。可通过 `getSuppressed()` 取得它们。这里的 `getCause()` 不会自动指向关闭异常。

## 25. 主体正常完成，但两个资源关闭时都失败，谁是主异常？

**答** 例如先声明 A，再声明 B。关闭时先执行 `B.close()`，它抛出的异常成为主异常。随后仍会尝试 `A.close()`，这次异常通常进入主异常的 `getSuppressed()`。如果主体本来准备返回结果，关闭失败也可能让方法改为抛出异常。

## 26. try-with-resources 后面的 catch 能捕获哪些阶段的异常？

**答** 可以捕获资源初始化、主体执行和资源关闭阶段最终向外传播的匹配异常。进入 `catch` 时，已成功初始化的资源已经过关闭处理。若关闭异常附着在主体异常上，单独捕获关闭异常的类型不会命中，需要在主异常上查看 `getSuppressed()`。

## 27. 异常链解决了什么问题？为什么不建议只用 `e.getMessage()` 创建新异常？

**答** 异常链能同时保留上层的业务含义和下层的具体失败。只传消息会丢失原异常的类型、调用栈等信息。可用 `throw new IllegalStateException("读取订单失败", e);`，调用方仍能通过 `getCause()` 检查底层原因。

## 28. `getMessage()` 和 `getCause()` 分别返回什么？下面的输出是什么？

```java
try {
    try {
        Integer.parseInt("unknown");
    } catch (NumberFormatException e) {
        throw new IllegalArgumentException("invalid age", e);
    }
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
    System.out.println(e.getCause().getClass().getSimpleName());
}
```

**答** 依次输出 **invalid age、NumberFormatException**。第一行取包装异常自己的消息，第二行读取导致包装异常的原始异常类型。

## 29. 重新抛出 `throw e;` 会把原始调用栈替换为当前行吗？

**答** 通常不会。常规异常对象在创建时记录调用栈，`throw e;` 重新抛出同一个对象，原有调用栈会保留。创建包装异常时会记录新的调用位置，传入原异常作为 `cause`，就能同时追踪两层位置。

## 30. 面对一长段异常堆栈，如何快速定位业务代码中的问题？

**答** 先读最外层异常，确认失败的业务操作。沿 `Caused by` 追踪直接原因，在相关异常的调用栈里定位最靠近出错点的业务类、方法和行号。遇到文件或连接关闭问题，还应查看 `Suppressed`，避免遗漏清理阶段的错误。

## 31. 自定义业务异常应该继承 Exception 还是 RuntimeException？

**答** 需要调用者明确决定如何恢复时，可以直接继承 `Exception` 并在接口声明。适合通过统一边界处理、调用者通常无法就地恢复的业务失败，可以继承 `RuntimeException`。关键是调用者的处理责任，两种方式都应给出明确的语义和必要的上下文。

## 32. 一个便于排查的业务异常通常要保留哪些信息？

**答** 可以保留稳定的业务错误码、简洁的失败原因，以及便于关联操作的标识。由底层异常引起时，构造器应接收 `Throwable cause` 并调用 `super(message, cause)`。调用者根据类型或错误码决定处理逻辑，避免依赖可能变化的消息文本。

## 33. 为什么异常不适合作为循环结束或正常条件判断的主要手段？

**答** 频繁构造异常、采集调用栈和沿调用链查找处理点会增加开销，也会模糊预期结果和错误的区别。读取流时可用 `read()` 返回的 `-1` 判断结束，查找字符时可用 `indexOf` 的返回值判断是否找到。

## 34. 捕获异常后直接返回 0 或 null 有什么风险？

**答** 调用者会把“调用失败”和“合法的零值或缺失”混为一谈。例如库存查询失败却返回 0，会把系统错误误判为售罄。只有默认值符合接口约定且调用者能正确理解时才适合降级，否则应保留并传递失败原因。

## 35. 为什么不建议每层都记录异常再原样抛出？

**答** 同一次失败会反复产生相同的堆栈，难以判断实际故障次数。底层可补充必要上下文并保留异常链，在真正处理或统一响应的边界记录一次完整异常。只记录 `e.getMessage()` 也可能遗漏关键调用位置。

## 36. 批量导入时，一条记录格式错误和整个文件读取失败应该如何分别处理？

**答** 把单条解析放在循环内，只捕获能够按行恢复的格式异常，记录行号、字段和原因，按约定继续下一条。把文件读取错误交给外层处理，终止本次读取并报告已处理数量和失败原因，避免把部分成功当成全部完成。

---

[← 注解](../annotations/)　·　[Java 总目录](../)　·　[Java 8 特性与函数式编程 →](../java8/)
