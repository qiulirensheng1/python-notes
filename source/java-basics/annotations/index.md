---
layout: page
title: Java 面试题 08 · 注解
date: 2026-12-29 00:00:00
description: 保留策略、注解继承、反射读取与字段校验。本专题共 36 道面试题，附答案与代码示例。
java_topic: 8
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Java 注解是什么？给字段加上 `@NotBlank` 就一定能阻止空值吗？

**答** 注解是附加在声明或类型使用位置上的结构化元数据。`@NotBlank` 可以描述字段不能为空的约束，但单独写上注解不会改变赋值语句。还需要校验器读取规则，并在接收输入等位置实际执行检查。

## 02. 怎样自定义注解？`@interface` 和普通 `interface` 有什么联系？

**答** 使用 `@interface` 声明注解类型，例如 `@interface Label { String value(); }`。注解类型是一种特殊接口，直接继承 `java.lang.annotation.Annotation`。它的元素用无参数方法声明，使用时写成 `@Label("姓名")`，读取时调用 `label.value()`。

## 03. 什么是元注解？JDK 8 中常见的五个元注解分别有什么用途？

**答** 元注解用来描述注解类型自身的使用规则，以下五个都在 `java.lang.annotation` 包中。

| 元注解 | 作用 |
|--------|------|
| `@Target` | 限制注解可以写在哪些位置 |
| `@Retention` | 确定注解信息保留到哪个阶段 |
| `@Documented` | 让文档工具在生成 API 文档时包含这类注解的使用信息 |
| `@Inherited` | 允许查询类上的注解时沿父类向上查找 |
| `@Repeatable` | 指定重复使用同一种注解时的容器注解 |

## 04. 如何让注解只能标在字段和方法上？不写 `@Target` 就能标在任何位置吗？

**答** 可声明 `@Target({ElementType.FIELD, ElementType.METHOD})`。在 Java 8 中，省略 `@Target` 时可用于除类型参数声明以外的声明位置，不能随意标在类型使用位置。`@Target({})` 则不允许直接标注任何声明或类型，适合仅作为其他注解的嵌套值。

## 05. `SOURCE`、`CLASS`、`RUNTIME` 三种保留策略有什么区别？

**答** 省略 `@Retention` 时默认是 `CLASS`。若要通过标准反射 API 读取类、字段或方法上的注解，通常需要显式选择 `RUNTIME`。

| 策略 | 编译时可处理 | 编译后保留在类文件中 | 运行时可通过反射读取 |
|------|--------------|----------------------|----------------------|
| `SOURCE` | 可以 | 否 | 否 |
| `CLASS` | 可以 | 是 | 否 |
| `RUNTIME` | 可以 | 是 | 是 |

## 06. 两个标记都写在同一个类上，反射能同时找到它们吗？下面输出什么？

```java
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Demo {
    @interface DefaultMark {}

    @Retention(RetentionPolicy.RUNTIME)
    @interface RuntimeMark {}

    @DefaultMark @RuntimeMark
    static class Order {}

    public static void main(String[] args) throws Exception {
        System.out.println(Order.class.isAnnotationPresent(DefaultMark.class));
        System.out.println(Order.class.isAnnotationPresent(RuntimeMark.class));
    }
}
```

**答** 依次输出 **false、true**。`DefaultMark` 使用默认的 `CLASS` 保留策略，反射看不到它。`RuntimeMark` 显式保留到运行时，所以能够从 `Order.class` 查询到。

## 07. `@Documented` 会让一个注解在运行时可见吗？

**答** 不会。`@Documented` 影响生成的 API 文档，`@Retention` 决定注解的保留策略。若希望调用者既能在文档里看到字段约束，又能通过反射读取它，需要分别配置这两个元注解。

## 08. 注解元素可以声明成哪些类型？为什么 `Integer` 和 `String[][]` 都不行？

**答** 允许使用基本类型、`String`、`Class` 及其参数化形式、枚举类型、注解类型，以及以上各类型的一维数组。包装类 `Integer` 不在允许范围内，可改成 `int`。多维数组也不合法，复杂结构可用嵌套注解描述。

## 09. 注解元素为什么不能用 null？某个配置可选时如何设计？

**答** 注解元素的值受语言规则限制，`null` 不能作为显式值或默认值。可以用 `String[] groups() default {};` 表示没有配置分组，或用枚举常量 `DEFAULT` 表示沿用默认策略。应选用不会与正常业务值混淆的表示。

## 10. 注解元素名叫 `value` 有什么特殊之处？什么时候必须写元素名？

**答** 如果只显式提供 `value`，可以将 `@Label(value = "姓名")` 简写为 `@Label("姓名")`，其他元素必须有默认值。若同时指定多个元素，就要写出各个名称，例如 `@Label(value = "姓名", required = true)`。

## 11. 注解里的 `default` 是接口默认方法吗？修改默认值会影响之前编译的使用方吗？

**答** 这里的 `default` 为注解元素指定缺省值，不提供方法体。使用处省略某个元素时，读取注解会采用当前注解类型声明中的默认值。因此只更新注解类型的默认值，也可能改变旧使用方读到的结果。显式写出的元素值不受影响。

## 12. 一个元素显式赋值，另一个使用默认值，下面的反射结果是什么？

```java
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Demo {
    @Retention(RetentionPolicy.RUNTIME)
    @interface Column {
        String value();
        int width() default 12;
    }

    @Column("email")
    String address;

    public static void main(String[] args) throws Exception {
        Column column = Demo.class.getDeclaredField("address").getAnnotation(Column.class);
        System.out.println(column.value());
        System.out.println(column.width());
    }
}
```

**答** 依次输出 **email、12**。`@Column("email")` 给 `value` 赋值，省略的 `width` 使用声明中的默认值 12。

## 13. 为什么 `@Limit(MAX)` 有时可以编译，有时又不能？

**答** 对基本类型或 `String` 类型的注解元素，实参必须是符合类型要求的编译期常量表达式。`static final int MAX = 10 * 2;` 可以使用，`static final int MAX = Integer.parseInt("20");` 需要调用方法，不能作为注解常量。只加 `final` 并不足够。

## 14. 数组类型的注解元素只传一个值时，能省略大括号吗？如何表达多个值？

**答** 可以。假设 `@interface Roles { String[] value(); }`，`@Roles("admin")` 等价于 `@Roles({"admin"})`。多个角色写成 `@Roles({"admin", "editor"})`，显式传空数组用 `@Roles({})`。

## 15. 如何用一个注解描述多条带有不同参数的规则？

**答** 可以把注解作为另一个注解的元素。例如 `@interface Rule { String field(); int max(); }` 和 `@interface Form { Rule[] value(); }`。使用时写 `@Form({@Rule(field = "name", max = 20), @Rule(field = "city", max = 30)})`，每条规则都保留自己的字段和上限。

## 16. 如何限制注解里指定的 Class 必须实现某个接口？

**答** 将元素声明为 `Class<? extends Validator> value();`，使用时传入 `@Check(NameValidator.class)`。编译器会检查类型关系，但不保证该类能直接实例化。若框架还要求具体类、无参构造器或特定访问权限，需要另外检查。

## 17. `@Override` 有什么价值？去掉后会影响方法的动态分派吗？

**答** 它让编译器检查该方法是否满足重写或实现方法的要求。例如把 `equals(Object)` 写成 `equals(User)` 时，标上 `@Override` 能及时发现误写成重载的问题。对于已经正确重写的方法，去掉注解不改变调用结果。

## 18. `@FunctionalInterface` 是否必须写？接口里有默认方法还能标它吗？

**答** 满足函数式接口条件就能接收 Lambda 表达式，注解是可选的编译期检查。默认方法和静态方法不增加抽象方法数量，与 `Object` 的公有实例方法签名相同的抽象声明也不计入。若新增了另一个独立的抽象方法，编译器会报告错误。

## 19. `@Deprecated` 和 `@SuppressWarnings` 的作用有什么区别？

**答** `@Deprecated` 告知使用方某个 API 已不建议继续使用，通常在文档中同时给出替代方式。`@SuppressWarnings("deprecation")` 让编译器在指定范围内抑制相应警告。抑制警告不改变代码行为，应尽量只标在已确认原因的最小范围上。

## 20. 读取注解时，`isAnnotationPresent`、`getAnnotation` 和 `getDeclaredAnnotation` 怎么选？

**答** 只需判断是否存在时使用 `isAnnotationPresent`。需要读取元素值时用 `getAnnotation`，未找到返回 `null`。只关心当前声明上直接标注的单个注解时用 `getDeclaredAnnotation`。针对可重复注解，想获取全部同类型标注应使用带 `ByType` 的方法。

## 21. `@Inherited` 对子类有什么影响？下面三个查询各输出什么？

```java
import java.lang.annotation.Inherited;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Demo {
    @Inherited
    @Retention(RetentionPolicy.RUNTIME)
    @interface Role { String value(); }

    @Role("staff")
    static class Parent {}
    static class Child extends Parent {}

    public static void main(String[] args) throws Exception {
        System.out.println(Child.class.getAnnotation(Role.class).value());
        System.out.println(Child.class.getDeclaredAnnotation(Role.class) == null);
        System.out.println(Child.class.isAnnotationPresent(Role.class));
    }
}
```

**答** 依次输出 **staff、true、true**。`Child` 没有直接声明 `Role`。查询允许继承的类注解时可以从父类得到 `staff`，只查当前声明则返回 `null`。如果子类显式标注同类型的单个注解，就优先取得子类的值。

## 22. 接口上的注解会因 `@Inherited` 传递给实现类吗？重写父类方法时呢？

**答** 都不会。`@Inherited` 的查找规则只适用于类沿父类继承链查找类级注解。接口上的注解要主动查接口，重写方法上的注解要按业务规则查父类或接口中的对应方法。若子类直接继承了父类方法，拿到的仍可能是父类原来声明的 `Method`。

## 23. 怎样定义一个能在同一位置多次使用的注解？容器有什么要求？

**答** 在 `Tag` 上写 `@Repeatable(Tags.class)`，并在 `Tags` 中声明 `Tag[] value();`。容器的其他元素要有默认值，保留期不得比 `Tag` 更短，适用位置也要兼容。实际使用时通常让两者具有相同的 `@Target` 和 `@Retention`。

## 24. 重复写两次注解，为什么 `getAnnotation` 反而可能返回 null？下面输出什么？

```java
import java.lang.annotation.Repeatable;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Demo {
    @Retention(RetentionPolicy.RUNTIME)
    @Repeatable(Tags.class)
    @interface Tag { String value(); }

    @Retention(RetentionPolicy.RUNTIME)
    @interface Tags { Tag[] value(); }

    @Tag("red") @Tag("blue")
    static class Product {}

    public static void main(String[] args) throws Exception {
        Tag[] tags = Product.class.getAnnotationsByType(Tag.class);
        System.out.println(Product.class.getAnnotation(Tag.class) == null);
        System.out.println(tags.length);
        System.out.println(tags[1].value());
    }
}
```

**答** 依次输出 **true、2、blue**。重复标注会通过容器 `Tags` 表示，单个 `getAnnotation(Tag.class)` 不会自动展开容器。`getAnnotationsByType` 能展开容器，并按例子中的标注顺序返回两个元素。

## 25. 可重复注解同时支持继承时，子类自己的注解与父类的注解会自动拼接吗？

**答** 不会。假设重复注解和容器都带有 `@Inherited`，子类自己已直接或通过容器声明了该类型注解，`getAnnotationsByType` 就返回子类这一层的结果。当前类没有时才继续查父类。需要合并多层结果时要逐层查询，并自行规定顺序和去重策略。

## 26. `ElementType.PARAMETER` 和 `ElementType.TYPE_USE` 有什么区别？

**答** `PARAMETER` 标注形参声明，例如配置请求参数名称。`TYPE_USE` 标注使用某个类型的位置，例如字段类型、返回类型、泛型实参或强制转换中的类型。前者通过 `Parameter` 读取，后者在可反射的类型位置通过 `AnnotatedType` 读取。

## 27. 注解只标在字段使用的类型上，直接查 Field 能读到吗？下面输出什么？

```java
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Field;

class Demo {
    @Target(ElementType.TYPE_USE)
    @Retention(RetentionPolicy.RUNTIME)
    @interface NonNull {}

    @NonNull String name;

    public static void main(String[] args) throws Exception {
        Field field = Demo.class.getDeclaredField("name");
        System.out.println(field.isAnnotationPresent(NonNull.class));
        System.out.println(field.getAnnotatedType().isAnnotationPresent(NonNull.class));
    }
}
```

**答** 依次输出 **false、true**。`NonNull` 只允许标注类型使用位置，因此这里标记的是 `String` 的使用位置。字段声明本身没有这个注解，需要从 `field.getAnnotatedType()` 查找。

## 28. 怎样读取某个方法第一个参数上的注解？必须保留源码参数名吗？

```java
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Method;

class Demo {
    @Target(ElementType.PARAMETER)
    @Retention(RetentionPolicy.RUNTIME)
    @interface Param { String value(); }

    void find(@Param("userId") long id) {}

    public static void main(String[] args) throws Exception {
        Method method = Demo.class.getDeclaredMethod("find", long.class);
        Param param = method.getParameters()[0].getAnnotation(Param.class);
        System.out.println(param.value());
    }
}
```

**答** 输出 **userId**。通过 `Method.getParameters()` 按位置取得参数，再读取 `Param`。这里取的是显式标注的值，与源码中形参名 `id` 是否通过 `-parameters` 保留无关。

## 29. 注解实例的 `getClass()` 和 `annotationType()` 有什么区别？

**答** `getClass()` 返回当前注解对象的具体实现类，业务代码不应依赖该实现的类名。`annotationType()` 返回定义注解的类型，例如 `Label.class`。编写通用注解处理逻辑时，通常按 `annotationType()` 判断要执行的规则。

## 30. 两个不同类上的注解实例能用 equals 比较吗？以下代码输出什么？

```java
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Demo {
    @Retention(RetentionPolicy.RUNTIME)
    @interface Level { int value() default 1; }

    @Level static class A {}
    @Level(1) static class B {}

    public static void main(String[] args) throws Exception {
        Level a = A.class.getAnnotation(Level.class);
        Level b = B.class.getAnnotation(Level.class);
        System.out.println(a.annotationType() == Level.class);
        System.out.println(a.equals(b));
    }
}
```

**答** 依次输出 **true、true**。同类型注解的所有对应元素值都相等时，注解实例就相等。一个省略了默认值，另一个显式写出 1，实际元素值相同。判断注解内容时不应依赖两个对象的引用是否相同。

## 31. 在 `@Admin` 上标注 `@Role("admin")`，能直接从使用 `@Admin` 的类上查到 Role 吗？

**答** 标准反射不会自动递归展开自定义组合注解。可以先查到 `Admin`，再到 `Admin.class` 上读取 `Role`。如果框架支持多层组合，需要约定同名配置的优先级，并防止循环引用导致无限递归。

## 32. 为什么接口方法明明写了注解，扫描实现类的方法却读不到？

**答** 接口方法和实现类方法是不同的声明。应根据框架约定先查实现方法，再查匹配的接口方法，或反过来。使用 JDK 动态代理时，调用处理器收到的 `Method` 通常来自接口，若规则写在实现类上，应定位到真实目标的方法再读取。

## 33. 编译期注解处理器和运行时反射分别适合做什么？

**答** 编译期处理器可以在编译期间检查声明、报告错误并生成新的源码或资源，适合检查重复配置、生成转换代码。运行时反射可以根据实际对象读取元数据并处理输入，适合校验字段值。编译期能识别 `SOURCE` 注解，运行时反射通常要求 `RUNTIME`。

## 34. 怎样设计一个自定义字段长度校验注解？空值、长度单位和错误配置如何处理？

**答** 例如用 `@interface MaxLength { int value(); }` 声明长度上限，限定目标为 `FIELD`，保留策略设为 `RUNTIME`。约定它只检查字符串长度，`null` 由必填规则处理。先检查上限非负和字段类型正确，再明确按 UTF-16 代码单元还是 Unicode 码点计数。

## 35. 如何读取一个字段的长度上限并判断是否超长？下面输出什么？

```java
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.Field;

class Demo {
    @Target(ElementType.FIELD)
    @Retention(RetentionPolicy.RUNTIME)
    @interface MaxLength { int value(); }

    @MaxLength(3)
    String nickname = "Java";

    public static void main(String[] args) throws Exception {
        Field field = Demo.class.getDeclaredField("nickname");
        int limit = field.getAnnotation(MaxLength.class).value();
        String value = (String) field.get(new Demo());
        System.out.println(limit);
        System.out.println(value != null && value.length() > limit);
    }
}
```

**答** 依次输出 **3、true**。注解提供上限 3，反射从对象中读到 `"Java"`，其 `length()` 为 4。真正判断超长的是最后一行的比较表达式。本例按 UTF-16 代码单元计数。

## 36. 把单字段校验扩展为通用校验器，怎样处理继承字段并减少重复反射？

**答** 初始化时从目标类逐级遍历父类，筛选受支持的实例字段，按声明类区分同名字段，检查注解参数和字段访问权限。把字段与规则整理成可复用的校验计划。每次校验只读取当前对象的值并执行规则，返回具体字段名和失败原因。不能把某个对象的字段值缓存成下一次的校验结果。

---

[← 反射与动态代理](../reflection/)　·　[Java 总目录](../)　·　[异常处理 →](../exceptions/)
