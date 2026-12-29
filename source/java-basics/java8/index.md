---
layout: page
title: Java 面试题 10 · Java 8 特性与函数式编程
date: 2026-12-29 00:00:00
description: Lambda、函数式接口、Stream 与 Optional。本专题共 36 道面试题，附答案与代码示例。
java_topic: 10
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. 什么是 Lambda 表达式？为什么 `Object f = x -> x + 1;` 无法编译？

**答** Lambda 用参数和方法体描述一段可以传递的行为。编译器需要从上下文确定目标函数式接口，才能推断参数类型和返回类型。`Object` 没有这样的抽象方法。写成 `IntUnaryOperator f = x -> x + 1;`，就明确了输入和输出都是 `int`。

## 02. 什么是函数式接口？一定要标注 `@FunctionalInterface` 吗？

**答** 函数式接口只有一个需要实现的抽象方法契约。多个父接口中可以合并为同一契约的抽象方法只算一个。默认方法、静态方法以及与 `Object` 的公共实例方法签名相符的声明不计入。注解可以省略，写上后编译器会检查接口是否符合要求。

## 03. Function、Consumer、Supplier、Predicate 各适合什么需求？

**答** 可以从“要不要输入”和“要返回什么”两个方面选择。下列接口都在 `java.util.function` 包中。

| 接口 | 核心方法 | 输入与结果 | 示例 |
|------|----------|------------|------|
| `Function<T, R>` | `apply` | 输入 T，返回 R | `Function<String, Integer> size = String::length;` |
| `Consumer<T>` | `accept` | 输入 T，无返回值 | `Consumer<String> print = System.out::println;` |
| `Supplier<T>` | `get` | 无参数，返回 T | `Supplier<String> name = () -> "访客";` |
| `Predicate<T>` | `test` | 输入 T，返回 `boolean` | `Predicate<String> empty = String::isEmpty;` |

## 04. `UnaryOperator`、`BinaryOperator` 和 `IntUnaryOperator` 有什么区别？

**答** `UnaryOperator<T>` 接受一个 T 并返回 T，适合清理字符串等同类型转换。`BinaryOperator<T>` 接受两个 T 并返回 T，适合合并两个结果。`IntUnaryOperator` 的 `applyAsInt` 直接接收和返回 `int`，避免在接口边界反复装箱、拆箱。

## 05. Lambda 表达式和匿名内部类中的 `this` 指向同一个对象吗？

```java
class Demo {
    String name = "外层";

    void show() {
        Runnable first = () -> System.out.println(this.name);
        Runnable second = new Runnable() {
            String name = "内层";
            public void run() {
                System.out.println(this.name);
            }
        };
        first.run();
        second.run();
    }

    public static void main(String[] args) {
        new Demo().show();
    }
}
```

**答** 依次输出 **外层、内层**。Lambda 沿用外部作用域中 `this` 的含义，匿名内部类有自己的实例。若在静态方法中直接写 Lambda，也不能凭空获得 `this`。

## 06. Lambda 为什么只能捕获 final 或 effectively final 的局部变量？对象内容能改吗？

**答** [Java 8 的捕获规则](https://docs.oracle.com/javase/specs/jls/se8/html/jls-15.html#jls-15.27.2)要求捕获的局部变量在初始化后不再重新赋值，这样 Lambda 使用的局部变量值就不会随外部赋值而变化。捕获引用时，受限制的是引用变量。可以调用 `builder.append("A")`，但在捕获它的方法中重新给 `builder` 赋值会导致编译失败。

## 07. 普通 for 循环和增强 for 循环中，为什么有时需要给循环变量另存一份副本？

**答** `for (int i = 0; i < 3; i++)` 的 `i` 会持续改变，不能直接被 Lambda 捕获。可以在循环体内声明 `int index = i;`，每轮捕获自己的 `index`。增强 `for` 的迭代变量在每轮都是一个新变量，只要该轮没有重新赋值就可以捕获。

## 08. 方法引用有哪些形式？`String::length` 的接收对象从哪里来？

**答** 方法引用用已有方法实现目标接口。未绑定的实例方法引用从函数式接口调用时的第一个参数取得接收对象。

| 形式 | 示例 | 等价 Lambda |
|------|------|-------------|
| 静态方法 | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| 已绑定实例方法 | `prefix::concat` | `s -> prefix.concat(s)` |
| 未绑定实例方法 | `String::length` | `s -> s.length()` |
| 构造方法 | `StringBuilder::new` | 无参场景为 `() -> new StringBuilder()` |

## 09. `prefix::concat` 与 `s -> prefix.concat(s)` 遇到 null 时，异常发生的时机一样吗？

**答** 不一样。设 `String prefix = null;`，赋值给 `Function<String, String>` 时，创建 `prefix::concat` 就需要绑定接收对象，会立即抛出 `NullPointerException`。创建 Lambda 可以成功，直到调用 `apply` 并执行方法体时才会解引用 `prefix`。

## 10. `compose` 和 `andThen` 的调用顺序有什么不同？

```java
java.util.function.Function<Integer, Integer> add = x -> x + 1;
java.util.function.Function<Integer, Integer> twice = x -> x * 2;
System.out.println(add.compose(twice).apply(3));
System.out.println(add.andThen(twice).apply(3));
```

**答** 依次输出 **7、8**。`add.compose(twice)` 先执行参数中的 `twice`，算出 `3 × 2 + 1`。`add.andThen(twice)` 先执行 `add`，再算 `(3 + 1) × 2`。

## 11. `Predicate.and` 和 `Predicate.or` 会短路吗？下面会发生空指针异常吗？

```java
java.util.function.Predicate<String> present = s -> s != null;
java.util.function.Predicate<String> longEnough = s -> s.length() >= 3;
System.out.println(present.and(longEnough).test(null));
System.out.println(present.negate().or(longEnough).test(null));
```

**答** 依次输出 **false、true**。`and` 在左侧为假时跳过右侧，`or` 在左侧为真时跳过右侧。因此两次都不会对 `null` 调用 `length()`。如果把长度检查放在最前面，就失去了这层保护。

## 12. Lambda 中可以直接抛出受检异常吗？

**答** 要看目标接口的抽象方法是否声明了兼容的异常。`Function.apply` 没有声明 `IOException`，因此不能直接把一个会抛出该异常的方法赋给 `Function`。可以在 Lambda 内处理异常，也可以定义一个声明 `throws IOException` 的函数式接口，把处理责任交给调用方。

## 13. 用 Lambda 作为重载方法的实参，为什么有时会出现调用歧义？

**答** 如果两个无继承关系的函数式接口都能接收这段 Lambda，且没有更具体的候选方法，编译器就无法选择。例如两个接口分别声明 `int run(int x)` 和 `int apply(int x)`，把 `x -> x + 1` 传给这两种接口的同名重载就可能有歧义。先赋给明确类型的变量，或在实参处指定目标接口即可。

## 14. Stream 解决了什么问题？一个典型的处理过程包含哪几部分？

**答** Stream 把一组数据的筛选、转换和汇总串在一起。以 `IntStream.of(60, 85, 90).filter(n -> n >= 80).sum()` 为例，`of` 提供数据源，`filter` 是中间操作，`sum` 是终止操作，最终得到 175。流本身不负责长期保存这些分数。

## 15. 中间操作何时执行？下面会打印几次数字？

```java
java.util.stream.IntStream stream = java.util.stream.IntStream.of(1, 2, 3)
        .map(n -> {
            System.out.println(n);
            return n * 10;
        });
System.out.println("开始");
System.out.println(stream.findFirst().getAsInt());
```

**答** 依次输出 **开始、1、10**。创建这条处理链时没有逐个转换数据。`findFirst` 需要第一个结果，读到 1、转换成 10 后就满足要求，后面的 2 和 3 无须再处理。

## 16. 同一个 IntStream 执行完 `sum()` 后还能再调用 `count()` 吗？

**答** 不能。[Stream 的使用约定](https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html)要求每条流只能使用一次，检测到复用时可能抛出 `IllegalStateException`。如果输入是数组，可以每次重新调用 `Arrays.stream(data)`。若只是同时需要总数和总和，`IntStream.summaryStatistics()` 可以一次遍历得到两个结果。

## 17. `filter` 和 `map` 的顺序可以随意交换吗？

```java
int[] scores = {55, 60, 90};
System.out.println(java.util.Arrays.stream(scores)
        .filter(n -> n >= 60).map(n -> n + 5).sum());
System.out.println(java.util.Arrays.stream(scores)
        .map(n -> n + 5).filter(n -> n >= 60).sum());
```

**答** 依次输出 **160、220**。先筛选时，55 分被排除，剩下 65 和 95。先加分时，55 变成 60，三条记录全部通过。要明确业务规则要求按原始分数还是调整后的分数筛选。

## 18. `map` 与 `flatMap` 的区别是什么？把两行整数展开后有几个元素？

```java
int[][] rows = {{1, 2}, {3, 4, 5}};
System.out.println(java.util.Arrays.stream(rows).map(row -> row.length).count());
System.out.println(java.util.Arrays.stream(rows)
        .flatMapToInt(row -> java.util.Arrays.stream(row)).count());
```

**答** 依次输出 **2、5**。`map` 把一行转成一个长度，结果仍有两个元素。`flatMapToInt` 把每一行转成一条整数流，再将各行的整数依次展开。一般的 `flatMap` 也可以把一个输入映射成零个、一个或多个输出。

## 19. 为什么有了 `Stream<Integer>`，还要使用 `IntStream`？

**答** `IntStream` 直接处理 `int`，提供 `sum`、`average`、`range` 和 `summaryStatistics` 等数值操作。可以用 `mapToInt(String::length)` 将字符串流转成长度流。需要包装类型时使用 `boxed()`，反向转换时应先处理可能的 `null`。

## 20. `IntStream.range` 与 `rangeClosed` 是否包含右端点？适合遍历数组下标的是哪个？

```java
System.out.println(java.util.stream.IntStream.range(1, 4).sum());
System.out.println(java.util.stream.IntStream.rangeClosed(1, 4).sum());
```

**答** 依次输出 **6、10**。`range(1, 4)` 只含 1、2、3，`rangeClosed(1, 4)` 还包含 4。访问数组下标时可用 `range(0, array.length)`，空数组也会自然得到空流。

## 21. 什么是短路操作？空流上的 `anyMatch`、`allMatch`、`noneMatch` 分别返回什么？

```java
System.out.println(java.util.stream.IntStream.empty().anyMatch(n -> n > 0));
System.out.println(java.util.stream.IntStream.empty().allMatch(n -> n > 0));
System.out.println(java.util.stream.IntStream.empty().noneMatch(n -> n > 0));
```

**答** 依次输出 **false、true、true**。短路操作只要能确定结果就可以停止。空流里找不到满足条件的元素，也找不到反例，因此 `allMatch` 和 `noneMatch` 都成立。如果业务要求“至少一条且全部合格”，还要单独验证数量。

## 22. `findFirst` 和 `findAny` 都只返回一个元素，为什么要分成两个方法？

**答** 如果流定义了遇到元素的顺序，`findFirst` 要返回顺序中的第一项，`findAny` 允许返回任意一项。空流时两者都返回空的结果容器。若需求是最早创建的订单，必须先明确时间顺序，或直接用 `min` 按创建时间比较。

## 23. `reduce` 的初始值为什么不能随便写？没有元素时如何处理？

```java
System.out.println(java.util.stream.IntStream.of(2, 3, 4).reduce(1, (a, b) -> a * b));
System.out.println(java.util.stream.IntStream.empty().reduce(1, (a, b) -> a * b));
System.out.println(java.util.stream.IntStream.empty().reduce(Integer::sum).isPresent());
```

**答** 依次输出 **24、1、false**。带初始值的重载要求该值是运算的单位元，例如乘法用 1，加法用 0，空流返回该值。不带初始值时，整数流用 `OptionalInt` 表示是否产生了结果。归约运算还应满足结合律，普通减法就不适合任意分组归约。

## 24. `reduce` 和 `collect` 怎样选？把多个单词拼成一句话适合用哪个？

**答** `reduce` 适合把两个值合并为一个新值，例如求和、求最大值。`collect` 适合向一个结果对象中逐步累积内容。例如 `Stream.of("Java", "8").collect(Collectors.joining(" "))` 得到 `"Java 8"`。需要可变缓冲区时，用 `collect` 提供的创建和合并机制，避免在 `reduce` 中反复修改同一个初始对象。

## 25. `sorted().limit(2)` 和 `limit(2).sorted()` 结果一样吗？无限流可以先排序吗？

**答** 对输入 `5, 1, 3`，前者先排序再取两个，得到 `1, 3`。后者只对前两个元素排序，得到 `1, 5`。对没有结束点的普通无序数据源，完整排序要等待所有输入，可能一直得不到首个结果。应先限定要处理的范围，再明确排序的业务含义。

## 26. 为什么不能把必须执行的业务逻辑写在 `peek` 中？读取文件时能用它关闭资源吗？

**答** `peek` 是惰性的中间操作，短路或优化可能使部分元素根本不经过它。即使全部遍历，空文件也不会触发一次回调。要处理每一行，可以显式调用 `forEach`。对 `Files.lines(path)` 这类持有文件资源的流，用 `try-with-resources` 保证正常结束、提前返回和抛出异常时都能执行关闭操作。

## 27. Optional 适合解决什么问题？返回 Optional 的方法还能返回 null 吗？

**答** `Optional<T>` 适合用作“查找可能没有结果”的返回类型。成功时返回包含结果的容器，未找到时返回 `Optional.empty()`。从语法上可以返回 `null`，但这样调用方还要先判断容器本身是否为空，失去了明确表达缺失状态的意义。

## 28. `Optional.of`、`ofNullable` 和 `empty` 有什么区别？空字符串会被当成没有值吗？

**答** `of(value)` 要求参数非空，传入 `null` 会抛出 `NullPointerException`。`ofNullable(value)` 允许 `null`，此时返回空容器。`empty()` 明确表示没有值。`Optional.of("")` 仍然有值，是否把空文本视为缺失需要业务自行规定。

## 29. Optional 的 `filter` 和 `map` 如何把纯空格输入转成默认用户名？

```java
String raw = "   ";
String name = java.util.Optional.ofNullable(raw)
        .map(String::trim)
        .filter(s -> !s.isEmpty())
        .orElse("访客");
System.out.println(name);
```

**答** 输出 **访客**。`map` 先清理首尾空格，`filter` 去掉长度为 0 的结果，`orElse` 再提供缺省值。若交换前两步，原始输入长度为 3，会通过过滤，最终拿到的就是空字符串。

## 30. Optional 的 `map` 和 `flatMap` 有什么区别？转换函数返回 null 会怎样？

**答** [Optional 的方法约定](https://docs.oracle.com/javase/8/docs/api/java/util/Optional.html)中，`map` 适合返回普通值的函数，转换结果为 `null` 时得到空容器。`flatMap` 适合函数本身就返回 `Optional<U>` 的情况，避免嵌套成两层容器。若这个函数实际返回了 `null`，调用 `flatMap` 会抛出 `NullPointerException`。

## 31. 有值时，`orElse` 和 `orElseGet` 还会执行备用逻辑吗？

```java
java.util.Optional<String> name = java.util.Optional.of("小林");
java.util.function.Supplier<String> fallback = () -> {
    System.out.println("执行查询");
    return "访客";
};
System.out.println(name.orElse(fallback.get()));
System.out.println(name.orElseGet(fallback));
```

**答** 依次输出 **执行查询、小林、小林**。调用 `orElse` 前要先求出参数值，所以 `fallback.get()` 已经执行。`orElseGet` 接收一个 `Supplier`，只在没有值时才调用它的 `get()`。备用结果涉及查库或昂贵计算时，优先按需获取。

## 32. 为什么直接调用 `Optional.get()` 仍有风险？记录必须存在时应该怎么写？

**答** 空容器调用 `get()` 会抛出 `NoSuchElementException`。如果业务要求一定能找到订单，JDK 8 中可以使用 `order.orElseThrow(() -> new IllegalArgumentException("订单不存在"))`。这样调用方能从异常中得到具体原因。

## 33. `ifPresent` 和 `map` 都能接收 Lambda，它们在返回值和用途上有什么区别？

**答** `ifPresent` 接收 `Consumer`，有值时执行一次操作，无返回值，适合打印或通知。`map` 接收 `Function`，产生新的 `Optional`，适合把用户名转换成长度等后续要继续使用的结果。空容器时两者都不会执行传入的函数。

## 34. 为什么 `IntStream.average()` 返回 OptionalDouble，而 `sum()` 直接返回 int？

```java
System.out.println(java.util.stream.IntStream.empty().sum());
System.out.println(java.util.stream.IntStream.empty().average().isPresent());
System.out.println(java.util.stream.IntStream.of(0).average().getAsDouble());
```

**答** 依次输出 **0、false、0.0**。空流求和可以返回加法单位元 0。空流没有可定义的平均数，`OptionalDouble` 可以区分“没有样本”和“有样本，平均数恰好为零”。

## 35. Lambda 中的返回值会从外层方法返回吗？如何提前结束查找？

**答** `return` 只结束当前 Lambda 的这次调用。在 `forEach` 中写 `if (x < 0) return;` 只会跳过本次剩余逻辑，后续元素仍可能继续处理。查找首个负数可以使用 `filter(x -> x < 0).findFirst()`，只关心是否存在时用 `anyMatch(x -> x < 0)`。

## 36. 如何从输入中选出第一个有效名称，并且只在全部无效时才计算备用名称？

```java
String[] inputs = {null, " ", "  小李 ", "小王"};
String chosen = java.util.Arrays.stream(inputs)
        .filter(java.util.Objects::nonNull)
        .map(String::trim)
        .filter(s -> !s.isEmpty())
        .findFirst()
        .orElseGet(() -> {
            System.out.println("生成默认值");
            return "访客";
        });
System.out.println(chosen);
```

**答** 输出 **小李**。先过滤 `null` 可避免调用 `trim` 时发生空指针异常。去掉首尾空格后再过滤空字符串，`findFirst` 保留输入顺序，找到第一个有效名称就停止。已有结果时 `orElseGet` 不会调用备用函数。

---

[← 异常处理](../exceptions/)　·　[Java 总目录](../)　·　[IO 流与序列化 →](../io/)
