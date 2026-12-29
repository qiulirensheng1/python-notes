---
layout: page
title: Java 面试题 06 · 泛型
date: 2026-12-29 00:00:00
description: 类型参数、通配符、类型擦除与堆污染。本专题共 36 道面试题，附答案与代码示例。
java_topic: 6
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. 泛型解决什么问题？如果只使用 Object 会怎样？

**答** 泛型可以把“输入和输出是什么类型”写进声明，让编译器检查。`Box<String>` 的 `set(T)` 只接收可赋给 `String` 的值，`get()` 可以直接返回 `String`。如果两处都写成 `Object`，传错类型可能要等到读取并强制转换时才暴露。

## 02. 类型参数和类型实参有什么区别？T、E、K、V 必须这样命名吗？

**答** 在 `class Box<T> {}` 中，`T` 是声明时的类型参数。使用 `Box<String>` 时，`String` 是类型实参。字母只是命名惯例，常用 `T` 表示类型、`E` 表示元素、`K` 和 `V` 表示键和值。含义复杂时也可以使用更具体的名字。

## 03. 泛型类、泛型接口和泛型方法分别在哪里声明类型参数？

**答** 类和接口在名称后声明，方法在返回类型前声明。普通类也能定义泛型方法。

| 形式 | 声明示例 | 类型参数作用范围 |
|------|----------|------------------|
| 泛型类 | `class Box<T> { T value; }` | 类的实例成员等位置 |
| 泛型接口 | `interface Reader<T> { T read(); }` | 接口中使用该参数的成员 |
| 泛型方法 | `static <T> T echo(T x) { return x; }` | 这一个方法的声明和方法体 |

## 04. 泛型类中所有使用 T 的方法都是泛型方法吗？

**答** 只有自己声明了类型参数的方法才是泛型方法。在 `Box<T>` 中，`T get()` 使用类的类型参数，`<R> R convert(R input)` 则声明了自己的 `R`。若把方法的参数也命名为 `T`，它会遮蔽类上的同名参数，二者没有必然关系。

## 05. 为什么不能写 `Box<int>`，却可以写 `Box<int[]>`？

**答** Java 泛型的类型实参必须是引用类型。`int` 是基本类型，可以改用 `Integer`。`int[]` 本身是引用类型，即使数组元素都是基本类型，也可以整体作为类型实参。

## 06. `new Box<>()` 和 `new Box()` 有什么区别？

**答** `Box<String> b = new Box<>();` 中的菱形语法让编译器根据目标类型、构造器实参等推断类型。`new Box()` 使用原始类型，把它赋给 `Box<String>` 通常会产生未经检查的转换警告。

## 07. 同一个泛型方法能在两次调用中返回不同的类型吗？下面输出什么？

```java
class Echo {
    <T> T echo(T input) { return input; }
}
Echo echo = new Echo();
String word = echo.echo("java");
Integer n = echo.echo(6);
System.out.println(word.length());
System.out.println(n + 1);
```

**答** 可以。依次输出 **4、7**。每次调用都会独立推断类型。第一次 `T` 为 `String`，第二次整数实参发生装箱，`T` 为 `Integer`。

## 08. 为什么 `class Box<T>` 中不能声明 `static T value`？静态方法还能使用泛型吗？

**答** 不同类型实参的实例共享同一个类的静态字段，静态上下文不能直接引用类的 `T`。静态方法可以声明自己的类型参数，例如 `static <U> U first(U[] items) { return items[0]; }`。

## 09. `<T extends Number>` 为什么能让方法直接调用 `doubleValue()`？

**答** 上界把可用的类型限制为 `Number` 或其子类型。编译器因此知道 `T` 一定具备 `Number` 的实例方法。没有显式上界时默认上界是 `Object`，无法直接调用 `doubleValue()`。

## 10. 一个类型参数可以同时有多个上界吗？顺序有什么要求？

**答** 可以，例如 `<T extends Number & Comparable<T>>` 要求 `T` 同时符合两个约束。若包含类，上界中最多只能有一个类，并且必须排第一。其他上界写接口，约束接口同样使用 `extends`。

## 11. `<T extends Comparable<? super T>>` 中的 `super T` 有什么用？

**答** 它允许 `T` 通过父类型获得比较能力。例如 `Person` 实现 `Comparable<Person>`，`Student` 继承 `Person`。指定 `T` 为 `Student` 时，学生能使用继承来的 `compareTo(Person)` 比较另一个学生。写死 `Comparable<T>` 会排除这种用法。

## 12. Integer 是 Number 的子类，为什么 `Box<Integer>` 不能赋给 `Box<Number>`？

**答** 普通泛型类型参数具有不变性。假如允许这种赋值，就能通过 `Box<Number>` 写入 `Double`，而原引用仍会把值当作 `Integer` 取出。只需要读取数值时，形参可写成 `Box<? extends Number>`。

## 13. 数组的协变和泛型的不变有什么实际区别？这段代码输出什么？

```java
Number[] values = new Integer[1];
try {
    values[0] = 2.5;
} catch (ArrayStoreException e) {
    System.out.println(e.getClass().getSimpleName());
}
System.out.println(values[0]);
```

**答** 依次输出 **ArrayStoreException、null**。数组允许把 `Integer[]` 赋给 `Number[]`，写入时实际数组只接受 `Integer` 或 `null`。写入 `Double` 失败后，元素仍为默认值。普通泛型会在赋值阶段就拒绝类似的类型放宽。

## 14. 方法参数应该用 `T` 还是 `?`？两个问号代表同一个类型吗？

**答** 需要把形参和返回值、多个参数之间的类型联系起来时，使用命名类型参数，例如 `<T> T read(Box<T> box)`。只关心某个未知类型的容器时，可以用 `Box<?>`。两个独立出现的 `?` 可以代表不同类型。

## 15. `Box<?>`、`Box<Object>` 和原始类型 `Box` 有什么区别？

**答** 假设 `Box<T>` 定义了 `T get()` 和 `void set(T value)`。

| 声明 | 可否接收 `Box<String>` | 通过 `set` 写入 |
|------|------------------------|----------------|
| `Box<?>` | 可以 | 直接传入的值只能保证 `null` 安全 |
| `Box<Object>` | 不可以 | 可写入任意对象引用 |
| `Box` | 可以 | 失去部分类型检查，调用 `set` 会有未经检查警告 |

## 16. `? extends Number` 允许读出什么类型？下面输出什么？

```java
class Box<T> {
    T value;
    Box(T value) { this.value = value; }
}
Box<? extends Number> source = new Box<Integer>(42);
Number n = source.value;
System.out.println(n.intValue());
System.out.println(n.getClass().getSimpleName());
```

**答** 依次输出 **42、Integer**。编译器只保证读取结果可赋给 `Number`，实际对象仍是 `Integer`。不能直接写入整数 42，因为相同声明也可能引用 `Box<Double>`。

## 17. `? super Integer` 为什么可以写入整数，读出时却只能保证是 Object？下面输出什么？

```java
class Box<T> { T value; }
Box<Number> box = new Box<>();
box.value = 2.5;
Box<? super Integer> target = box;
Object before = target.value;
target.value = 7;
System.out.println(before);
System.out.println(box.value);
```

**答** 依次输出 **2.5、7**。实际类型参数可以是 `Integer`、`Number` 或 `Object` 等，写入 `Integer` 对这些类型都安全。原来存放的对象可能是其他类型，所以不能把读取结果直接赋给 `Integer`。

## 18. PECS 原则是什么？如何声明一个从源盒子复制到目标盒子的方法？

**答** PECS 指 Producer Extends、Consumer Super。可写 `static <T> void copy(Box<? extends T> src, Box<? super T> dst)`，方法体执行 `dst.set(src.get());`。源提供值，目标接收值。例如从 `Box<Integer>` 复制到 `Box<Number>` 时可以令 `T` 为 `Integer`。

## 19. 如果一个盒子必须既读又写同一种类型，应该怎么声明？

**答** 通常使用 `Box<T>`。例如 `<T> T replace(Box<T> box, T next)` 能读出原值、写入新值并把原值以 `T` 返回。上界通配符限制写入，下界通配符会丢失读取结果的精确类型。

## 20. 为什么 `Box<?> b` 执行 `b.set(b.get())` 可能发生捕获类型错误？怎么解决？

**答** 编译器对不同位置的通配符做捕获转换时，可能产生两个无法证明相同的类型。可以写辅助方法 `<T> void putBack(Box<T> box) { box.set(box.get()); }`，再调用 `putBack(b)`，让同一个 `T` 连接读写操作。

## 21. 为什么 `<T super Integer>` 不能用于声明泛型方法？

**答** 命名类型参数在声明时支持上界，不能用 `super` 声明下界。若方法要向某个参数写入整数，可以在使用类型时写 `Box<? super Integer>`，把下界约束放在通配符上。

## 22. 什么是泛型擦除？无界和有界类型参数分别擦除成什么？

**答** 编译器完成类型检查后，把参数化类型转换为对应的原始类型，并在需要的位置插入类型转换。无界 `T` 擦除为 `Object`，有界 `T` 擦除为最左侧上界的擦除类型。例如 `<T extends Number & Comparable<T>>` 中的 `T` 擦除为 `Number`。

## 23. 不同类型实参会产生不同的 Class 对象吗？以下代码输出什么？

```java
class Box<T> {}
Box<String> text = new Box<>();
Box<Integer> number = new Box<>();
System.out.println(text.getClass() == number.getClass());
System.out.println(text.getClass().getTypeParameters()[0].getName());
```

**答** 依次输出 **true、T**。两次实例化使用同一个类。`getTypeParameters()` 能拿到类声明中的类型变量 `T`，无法从这个普通实例直接恢复它创建时传入的 `String`。

## 24. 类型已经擦除，为什么从 `Box<String>` 取值仍然能直接赋给 String？

**答** 编译器利用源码中的泛型约束检查类型。若 `T get()` 擦除后返回 `Object`，在 `String s = box.get();` 这样的读取位置，编译器会插入转换到 `String` 的检查。若原始类型绕过了写入检查，异常可能在这里才出现。

## 25. 能用 `send(Box<String>)` 和 `send(Box<Integer>)` 定义两个重载吗？

**答** 不能。两者擦除后都是 `send(Box)`，发生签名冲突。可以使用不同方法名，或在行为确实相同时写一个泛型方法。仅改变返回类型也不能区分重载。

## 26. 什么是桥接方法？为什么类型擦除后可能需要它？

**答** 若 `Parent<T>` 定义 `void set(T value)`，其擦除签名为 `set(Object)`。子类 `Child extends Parent<String>` 重写的是 `set(String)`。编译器为子类生成 `set(Object)` 桥接方法，把参数转成 `String` 再转发，从而保留经父类引用调用时的重写行为。

## 27. 反射为什么能在下面的子类中找到两个参数不同的 set 方法？各输出什么？

```java
class Parent<T> {
    void set(T value) {}
}
class Child extends Parent<String> {
    @Override void set(String value) {}
}
System.out.println(Child.class.getDeclaredMethod("set", String.class).isBridge());
System.out.println(Child.class.getDeclaredMethod("set", Object.class).isBridge());
```

**答** 依次输出 **false、true**。接收 `String` 的方法是源码中声明的实现，接收 `Object` 的方法是编译器生成的桥接方法。通过反射扫描业务方法时，可用 `Method.isBridge()` 识别它，避免重复处理。

## 28. 为什么不能直接 `new T()` 或写 `T.class`？怎样创建 T 的实例？

**答** 类型参数没有可直接使用的类字面量，也不能保证实参类型存在可访问的无参构造器。调用方可以传入 `Supplier<T>`，例如 `Student::new`，由方法调用 `factory.get()`。若已传入 `Class<T> type`，也可以查找并调用合适的构造器。

## 29. 可以声明 `T[]` 吗？为什么不能直接 `new T[10]`？

**答** 可以声明数组变量 `T[]`，但创建数组时必须知道运行时的组件类型。擦除后的代码通常无法取得实际的 `T`。拿到 `Class<T>` 后可以使用 `Array.newInstance`，或让调用者传入 `IntFunction<T[]>`，例如 `String[]::new`。

## 30. 为什么 `new Box<String>[3]` 不合法，而 `new Box<?>[3]` 合法？

**答** 数组写入时会检查实际组件类型，运行时却无法判断一个 `Box` 的实参究竟是 `String` 还是 `Integer`。`Box<?>` 是可具体化类型，允许任意实参的盒子，仅检查组件是否为 `Box` 就能满足这个声明的要求。

## 31. 当 `obj` 的声明类型为 Object 时，能用 `obj instanceof Box<String>` 检查类型吗？

**答** 不能。可以先判断 `obj instanceof Box<?>`，需要时再读取内容并用 `instanceof String` 判断当前值。即使内容是字符串，也只能证明当前值的类型，不能证明盒子当初声明成了 `Box<String>`。

## 32. 泛型信息在运行时会全部消失吗？反射怎么读取字段的实际类型参数？

**答** 类、字段、方法等声明的泛型签名仍可保留。对声明为 `Box<String> name` 的字段，`field.getType()` 返回 `Box.class`，`field.getGenericType()` 可得到 `ParameterizedType`，再用 `getActualTypeArguments()` 读取实参。实参也可能是类型变量、通配符或嵌套参数化类型，不宜直接强转成 `Class`。

## 33. 为什么显式声明一个具体子类就能用反射取到父类的泛型实参？下面输出什么？

```java
class Box<T> {}
class TextBox extends Box<String> {}
java.lang.reflect.Type parent = TextBox.class.getGenericSuperclass();
java.lang.reflect.ParameterizedType type =
        (java.lang.reflect.ParameterizedType) parent;
System.out.println(type.getRawType() == Box.class);
System.out.println(type.getActualTypeArguments()[0] == String.class);
```

**答** 依次输出 **true、true**。`TextBox` 明确把 `Box<String>` 写在父类声明中，反射读取的是这段签名。如果子类仍写成 `Child<U> extends Box<U>`，直接读到的是类型变量 `U`，还需要结合具体继承关系解析。

## 34. 什么是堆污染？下面的错误在哪一步暴露？输出什么？

```java
class Box<T> { T value; }
Box<String> text = new Box<>();
Box raw = text;
raw.value = 42;
System.out.println(raw.value);
try {
    text.value.length();
} catch (ClassCastException e) {
    System.out.println(e.getClass().getSimpleName());
}
```

**答** 依次输出 **42、ClassCastException**。原始类型和参数化引用指向同一个盒子。用原始类型写入整数会产生未经检查的警告，破坏 `Box<String>` 的类型保证，这就是堆污染的一种成因。按 `String` 读取时才执行类型转换检查并失败。

## 35. 泛型可变参数为什么容易引入堆污染？

**答** `Box<String>... boxes` 实际接收一个数组。若把数组赋给 `Object[]`，再经这个引用写入 `Box<Integer>`，运行时只能验证元素是 `Box`，无法检查内部类型参数。调用方随后按 `String` 读取就可能抛出 `ClassCastException`。

## 36. `@SafeVarargs` 能保证代码运行时安全吗？JDK 8 中可以标在哪里？

**答** 它是作者对泛型可变参数使用方式的安全承诺，用来抑制特定的未经检查警告，不会增加运行时检查。JDK 8 允许把它标在可变参数构造器、静态方法或 `final` 实例方法上。使用前要确认没有不安全地写入参数数组，也没有把数组暴露给可能污染它的代码。

---

[← Java 关键字与执行顺序](../keywords/)　·　[Java 总目录](../)　·　[反射与动态代理 →](../reflection/)
