---
layout: page
title: Java 面试题 07 · 反射与动态代理
date: 2026-12-29 00:00:00
description: 类信息、方法调用、代理对象与调用处理器。本专题共 36 道面试题，附答案与代码示例。
java_topic: 7
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. 什么是 Java 反射？在什么情况下适合使用？

**答** 反射允许程序在运行时根据 `Class` 对象查询类的构造器、字段和方法，并在访问权限允许时创建对象、读写字段或调用方法。例如，导入工具可以根据字段上的注解决定如何读取一行数据。若目标类型和方法在编译时已经确定，直接调用更便于检查和重构。

## 02. 反射中 Class、Constructor、Field 和 Method 各自表示什么？

**答** `Class` 描述类型，其余三个类分别描述构造器、字段和方法。获取成员的描述对象和实际执行操作是两个步骤。

| 描述对象 | 常用写法 | 用途 |
|----------|----------|------|
| `Class<?>` | `User.class` | 查询类型及其成员 |
| `Constructor<?>` | `type.getDeclaredConstructor()` | 通过 `newInstance` 创建对象 |
| `Field` | `type.getDeclaredField("name")` | 通过 `get`、`set` 读写字段 |
| `Method` | `type.getMethod("getName")` | 通过 `invoke` 调用方法 |

## 03. `User.class`、`obj.getClass()` 和 `Class.forName(name)` 应该怎么选？

**答** 已知具体类型时用类字面量 `User.class`。有非空对象且想知道实际类型时用 `obj.getClass()`。类名来自配置时可以用 `Class.forName(name)`，普通类使用包含包名的二进制名称，找不到时会抛出 `ClassNotFoundException`。

## 04. 变量声明为父类，调用 getClass 得到哪个类？下面输出什么？

```java
class Parent {}
class Child extends Parent {}
Parent value = new Child();
System.out.println(value.getClass() == Child.class);
System.out.println(value.getClass() == Parent.class);
System.out.println(Parent.class.isInstance(value));
```

**答** 依次输出 **true、false、true**。`getClass()` 返回对象的实际类型。`isInstance` 检查对象能否赋给指定的引用类型，因此子类对象也符合父类要求。

## 05. `isAssignableFrom` 和 `isInstance` 的区别是什么？方向怎么记？

**答** 对引用类型，`A.class.isAssignableFrom(B.class)` 判断 B 类型的引用能否直接赋给 A 类型的变量，方向是左侧接收右侧。例如 `Number.class.isAssignableFrom(Integer.class)` 为 `true`。基本类型只有类型相同才返回 `true`，所以 `long.class.isAssignableFrom(int.class)` 为 `false`。`Number.class.isInstance(obj)` 检查具体对象，传入 `null` 返回 `false`。

## 06. `getMethods()` 和 `getDeclaredMethods()` 有什么区别？结果顺序固定吗？

**答** `getMethods()` 获取该类型可见的公有方法，包含继承的公有方法。`getDeclaredMethods()` 获取本类型声明的方法，包括非公有方法，不包含只从父类继承的方法。两者的返回顺序都没有保证，需要固定顺序时应明确排序。

## 07. 子类和父类有同名字段，反射读取哪个值？下面输出什么？

```java
class Parent { public String name = "parent"; }
class Child extends Parent { public String name = "child"; }
Child obj = new Child();
System.out.println(Parent.class.getDeclaredField("name").get(obj));
System.out.println(Child.class.getDeclaredField("name").get(obj));
```

**答** 依次输出 **parent、child**。子类字段隐藏父类同名字段，同一对象中可以同时保存两份值。`Field` 对象指定了声明字段的类，读取时不会像被重写的实例方法一样动态选择。

## 08. 如何找到父类声明的私有字段？`getFields()` 能拿到吗？

**答** `getFields()` 只返回公有字段。`Child.class.getDeclaredFields()` 也不包含父类声明的字段。可从当前类型开始逐级调用 `getSuperclass()`，在每一级用 `getDeclaredField(name)` 查找。父子类有同名字段时，需明确优先选择哪个声明。

## 09. 用反射查找重载方法时，传 `Integer.class` 可以找到参数为 `int` 的方法吗？

**答** 不能。`getMethod` 和 `getDeclaredMethod` 按方法名及参数类型的精确序列查找。查找 `setAge(int)` 应传 `int.class` 或 `Integer.TYPE`。传入 `Integer.class` 会查找 `setAge(Integer)`，不存在时抛出 `NoSuchMethodException`。

## 10. 查找方法要求类型精确匹配，调用 Method.invoke 时也一样吗？下面输出什么？

```java
class Calculator {
    public long twice(long n) { return n * 2; }
}
java.lang.reflect.Method method = Calculator.class.getMethod("twice", long.class);
Object result = method.invoke(new Calculator(), Integer.valueOf(6));
System.out.println(result);
System.out.println(result.getClass().getSimpleName());
```

**答** 依次输出 **12、Long**。查找时指定准确的 `long.class`。调用时允许把 `Integer` 拆成 `int` 再拓宽为 `long`，返回的基本类型 `long` 会装箱成 `Long`。反向的隐式窄化通常会导致 `IllegalArgumentException`。

## 11. 如何通过反射调用带参构造器？为什么优先使用 Constructor.newInstance？

**答** 例如 `User.class.getDeclaredConstructor(String.class).newInstance("小林")`。先按形参类型选定构造器，再传入实参。`Class.newInstance()` 只能尝试调用无参构造器，`Constructor.newInstance` 支持带参构造器，并把构造器内部抛出的异常包装为 `InvocationTargetException`。

## 12. 为什么用反射创建非静态成员内部类，有时找不到源码中的无参构造器？

**答** 非静态成员内部类的实例需要关联外部类实例。假设 `Outer.Inner` 是这样的类，源码没有显式构造参数，通常需要写 `Outer.Inner.class.getDeclaredConstructor(Outer.class).newInstance(outer)`。静态嵌套类没有这个隐含的外部实例参数。

## 13. `getDeclaredMethod` 能找到私有方法，为什么调用时还会抛出 IllegalAccessException？

**答** 查到声明并不表示调用方具备访问权限。在访问规则允许的前提下，可以对该 `Method` 调用 `setAccessible(true)` 再执行。它只影响这个反射对象的访问检查，不能改写源码中的修饰符，也不保证在所有运行环境中都能成功。

## 14. 调用静态方法、读取静态字段时，反射 API 的对象参数传什么？

**答** 静态成员无需接收实例，可以用 `method.invoke(null, args)` 或 `field.get(null)`。调用实例成员时，接收对象必须非空且类型兼容。实例方法调用时接收对象为空会抛出 `NullPointerException`，类型不兼容会抛出 `IllegalArgumentException`。

## 15. 从父类取得的 Method 调用到子类对象上，执行哪个实现？下面输出什么？

```java
class Parent { public String name() { return "parent"; } }
class Child extends Parent {
    @Override public String name() { return "child"; }
}
java.lang.reflect.Method m = Parent.class.getMethod("name");
System.out.println(m.invoke(new Parent()));
System.out.println(m.invoke(new Child()));
```

**答** 依次输出 **parent、child**。`Method.invoke` 调用可重写的实例方法时仍然遵循动态分派规则。取得父类的 `Method` 并不能强制子类对象执行父类实现。

## 16. 目标方法本身接收一个 String 数组，为什么反射调用时常常要把数组转为 Object？

```java
class Counter {
    public int count(String[] words) { return words.length; }
}
java.lang.reflect.Method m = Counter.class.getMethod("count", String[].class);
String[] words = {"red", "blue"};
System.out.println(m.invoke(new Counter(), (Object) words));
System.out.println(m.invoke(new Counter(), new Object[]{words}));
```

**答** 依次输出 **2、2**。`invoke` 的最后一个参数是 `Object...`。如果直接写 `m.invoke(new Counter(), words)`，这里的 `String[]` 会被当成整组实参。反射检查发现提供了两个实参，目标方法只需要一个，因此在进入 `count` 前就会抛出 `IllegalArgumentException`。题中两种写法都明确把整个数组作为唯一的实参。

## 17. 如何区分反射调用失败和业务方法自己抛出的异常？下面输出什么？

```java
class Service {
    public void run() { throw new IllegalStateException("closed"); }
}
try {
    Service.class.getMethod("run").invoke(new Service());
} catch (java.lang.reflect.InvocationTargetException e) {
    System.out.println(e.getCause().getClass().getSimpleName());
    System.out.println(e.getCause().getMessage());
}
```

**答** 依次输出 **IllegalStateException、closed**。目标方法内部抛出的异常由 `InvocationTargetException` 包装，可用 `getCause()` 取出。访问被拒绝、实参不匹配等问题通常在进入目标方法前就已发生，需分别处理。

## 18. 为什么反射读到的形参名可能是 `arg0`？怎么确认它来自源码？

**答** 对普通 Java 方法，使用 `javac -parameters` 编译可以保留方法参数名。通过 `method.getParameters()` 获取形参后，先检查 `Parameter.isNamePresent()`。未保留真实名称时，`getName()` 可能返回 `arg0` 这样的合成名称。

## 19. 反射如何区分一个字段的原始类型和完整泛型声明？

**答** 假设有 `Box<String> name`。`field.getType()` 得到 `Box.class`，而 `field.getGenericType()` 能读到包含 `String` 的参数化类型。获取方法返回类型时，对应使用 `getReturnType()` 和 `getGenericReturnType()`。要先判断结果是否是 `ParameterizedType`，普通字段也可能直接返回 `Class`。

## 20. 源码里只写了一个方法，反射扫描时为什么可能出现两个相似的方法？

**答** 泛型重写或协变返回类型可能让编译器生成桥接方法，以兼容父类或接口的调用签名。可以用 `Method.isBridge()` 判断桥接方法，`isSynthetic()` 可识别更广泛的编译器合成成员。扫描业务方法时应避免把同一个逻辑方法注册两次。

## 21. 反射为什么可能比直接调用慢？如何减少不必要的开销？

**答** 重复查找成员、访问检查、参数数组构造、装拆箱都会引入额外工作。若同一个类型需要处理大量对象，可以在初始化时解析一次成员信息，之后复用。缓存方法时要区分声明类和形参类型，实际收益应通过测量判断。

## 22. 代理模式解决什么问题？代理对象和目标对象各做什么？

**答** 代理向调用方提供约定好的接口，负责在请求前后加入校验、计时、记录异常等逻辑。目标对象执行实际业务。调用方通过代理访问目标时，不必在每个业务方法中重复上述逻辑。

## 23. 静态代理和动态代理的区别是什么？

**答** 静态代理由开发者提前编写代理类，逐个实现要转发的方法。动态代理在运行时生成代理类，可以让多个接口方法共享一段处理逻辑。接口很小、转发规则各不相同时，手写静态代理也很直观。

## 24. JDK 动态代理的基本调用流程是什么？它一定需要真实目标对象吗？

**答** 调用代理的接口方法后，生成的代理方法把代理对象、方法描述和参数交给 `InvocationHandler.invoke`。处理器可以调用真实对象，也可以自己计算结果或把请求转换为远程调用。代理可以在没有本地目标实例的情况下工作。

## 25. `Proxy.newProxyInstance` 的三个参数分别是什么？

**答** 第一项是能正确识别代理接口的类加载器，第二项是代理要实现的接口数组，第三项是接收方法调用的 `InvocationHandler`。例如 `Proxy.newProxyInstance(Service.class.getClassLoader(), new Class<?>[]{Service.class}, handler)`。接口数组中传具体实现类会导致 `IllegalArgumentException`。

## 26. InvocationHandler.invoke 中的 proxy、method、args 各表示什么？

**答** `proxy` 是调用方拿到的代理实例，`method` 描述当前被调用的方法，`args` 是按形参顺序排列的实际参数。基本类型实参会被装箱，无参方法的 `args` 可以为 `null`，所以直接访问 `args.length` 可能抛出空指针异常。

## 27. 只有接口和调用处理器，没有实现类，下面的动态代理能否工作？输出什么？

```java
import java.lang.reflect.Proxy;

class Demo {
    public interface Greeter {
        String hello(String name);
    }

    public static void main(String[] args) throws Exception {
        Greeter greeter = (Greeter) Proxy.newProxyInstance(
                Greeter.class.getClassLoader(), new Class<?>[]{Greeter.class},
                (proxy, method, values) -> method.getName() + " " + values[0]);
        System.out.println(greeter.hello("Java"));
        System.out.println(Proxy.isProxyClass(greeter.getClass()));
    }
}
```

**答** 可以。依次输出 **hello Java、true**。生成的代理实现了 `Greeter`。这个示例的处理器直接根据方法名和首个实参计算问候语，`Proxy.isProxyClass` 能确认该类由 JDK 代理机制生成。

## 28. 为什么在调用处理器内执行 `method.invoke(proxy, args)` 容易无限递归？

**答** `proxy` 本身就是代理对象。通过它再次调用同一个接口方法，会重新进入当前处理器。已有真实实现时应使用 `method.invoke(target, args)` 转发，并保证 `target` 指向预期的目标对象。

## 29. 代理通过反射转发调用时，为什么要解包 InvocationTargetException？

**答** 反射会把目标抛出的异常包在 `InvocationTargetException` 中。如果处理器把这层包装直接抛给代理，调用方可能无法按接口约定捕获业务异常。通常只捕获这层反射包装，再执行 `throw e.getCause();`，保留原异常对象及其调用栈。

## 30. 接口声明了 IOException，下面的调用者能收到原来的异常吗？输出什么？

```java
import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;

class Demo {
    public interface Reader {
        String read() throws IOException;
    }

    public static void main(String[] args) throws Exception {
        Reader target = () -> { throw new IOException("missing"); };
        Reader reader = (Reader) Proxy.newProxyInstance(
                Reader.class.getClassLoader(), new Class<?>[]{Reader.class},
                (proxy, method, values) -> {
                    try {
                        return method.invoke(target, values);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();
                    }
                });
        try {
            reader.read();
        } catch (IOException e) {
            System.out.println(e.getClass().getSimpleName());
            System.out.println(e.getMessage());
        }
    }
}
```

**答** 能。依次输出 **IOException、missing**。处理器解包后抛出的 `IOException` 已在 `read()` 的 `throws` 中声明，调用方可以直接捕获它。

## 31. 为什么调用 JDK 代理时有时会收到 UndeclaredThrowableException？

**答** 当处理器抛出接口方法没有允许的受检异常时，代理会把它包装成 `UndeclaredThrowableException`。例如接口的 `run()` 没有声明受检异常，而处理器抛出了 `IOException`。可以通过 `getCause()` 找到原异常。`RuntimeException` 和 `Error` 不受该受检异常规则限制。

## 32. 接口方法返回 int，调用处理器返回 null 或 Long 会怎样？

**答** 代理需要把处理器的返回值转换成 `Integer` 再拆箱为 `int`。返回 `null` 会触发 `NullPointerException`，返回 `Long` 会触发 `ClassCastException`，即使其数值能放进 `int`。对于返回 `void` 的方法，处理器通常返回 `null`。

## 33. 为什么在处理器里打印 proxy 可能递归？代理的 equals 和 hashCode 怎么处理？

**答** JDK 代理会把 `toString`、`equals` 和 `hashCode` 也交给处理器。日志拼接 `proxy` 时可能再次进入 `toString`。可以打印方法名，或明确约定代理按身份判等，用 `proxy == args[0]` 和 `System.identityHashCode(proxy)` 配对实现，避免破坏判等约定。

## 34. 怎样给代理加方法耗时统计，同时保留原方法返回值和异常？

**答** 进入处理器时用 `System.nanoTime()` 记录起点，在 `try` 内转发并返回结果，捕获 `InvocationTargetException` 时抛出原异常。在 `finally` 里用结束时间减去起点，成功与失败都能记录。统计逻辑自身要避免抛出异常或执行 `return`，以免覆盖业务结果。

## 35. JDK 动态代理和 CGLIB 子类代理有什么区别？final 有哪些影响？

**答** 选择时先看调用方依赖的是接口还是具体类，再检查需要拦截的方法能否重写。

| 对比项 | JDK 动态代理 | CGLIB 子类代理 |
|--------|---------------|-----------------|
| 生成方式 | 实现指定接口 | 生成目标类的子类 |
| 使用条件 | 通过代理接口调用 | 目标类允许继承，目标方法允许重写 |
| `final` 类 | 仍可通过它实现的接口转发 | 不能生成该类的子类 |
| `final` 实例方法 | 可经对应接口方法转发 | 无法通过重写拦截 |
| 依赖 | JDK 自带 | 需要相应的字节码生成库 |

## 36. 为什么从代理外部调用能触发增强，目标方法里的 `this.save()` 却可能绕过增强？

**答** 在代理持有独立目标对象的模式下，外部调用先到代理，转发后方法内的 `this` 指向真实目标。目标对象直接调用自己的 `save()`，这次调用没有经过代理。需要两次独立增强时，可把 `save` 提取到另一个通过代理调用的协作对象。

---

[← 泛型](../generics/)　·　[Java 总目录](../)　·　[注解 →](../annotations/)
