MEMORY
{
    boot     : ORIGIN = 0xFFFFFC00, LENGTH = 0x0000200
    ram_boot : ORIGIN = 0x00008000, LENGTH = 32K
    i_ram_user : ORIGIN = 0x00000000, LENGTH = 32K
    i_psram    : ORIGIN = 0x02000000, LENGTH = 32M


    d_ram_user : ORIGIN = 0x40000000, LENGTH = 32K
    d_usb_ram  : ORIGIN = 0x40008000, LENGTH = 32K
    d_line_ram : ORIGIN = 0x40020000, LENGTH = 96K
    d_psram    : ORIGIN = 0x42000000, LENGTH = 32M
	d_flash    : ORIGIN = 0x44000000, LENGTH = 32M

	mp3_text   : ORIGIN = 0x00008000, LENGTH = 32K
    mp3_ram	   : ORIGIN = 0x40020000, LENGTH = 96K
    nes_text   : ORIGIN = 0x00008000, LENGTH = 32K    
    nes_ram	   : ORIGIN = 0x40020000, LENGTH = 96K

    exsdram    : ORIGIN = 0x00000000, LENGTH = 8M
    FLASH_LMA  : ORIGIN = 0x00000000, LENGTH = 32M
}

ENTRY(Reset_Handler)
 
SECTIONS
{
    __psram_size = (boot_psram_size * 1024*1024);
    /* bootsec */
    .bootsec :
    {
        KEEP(*(.bootsec))
    } > boot AT>FLASH_LMA


    /* user code in sram */ 
	.on_sram_code : ALIGN(512)
    {
_sram_code_start = .;  
        *reset.o(*.text)
        . = ALIGN(0x4) ;
        KEEP(*(*.vectors*))
        KEEP(*reset.S.o(*.text*))
        KEEP(*csi_rv32_asm.S.o(*.text*))
		*(.boot_kepttext)
        *(.sram_text)
        . = ALIGN(0x4) ;

_sram_code_end = .;  
    } > i_ram_user AT>FLASH_LMA

    /* user data in sram */ 
    _on_sram_data_vma = ORIGIN(d_ram_user) + SIZEOF(.on_sram_code);
	.on_sram_data (_on_sram_data_vma): 
    {
        . = ALIGN (4) ;
_sram_data_start = .; 
        *(.boot_keptdata)
        *(.boot_keptcode)
		*(.sram_code)
        *(.sram_data)
        . = ALIGN(0x4) ;
_sram_data_end = .; 
    } > d_ram_user AT>FLASH_LMA
    /* user variable and buf use in sram */ 
    .sram_data (NOLOAD):
    {
__sram_start = .;
        /* buff if need run in sram */
        *(.sram_usb11fifo)
        *(.sram_comm)
    } > d_ram_user  
__sram_remian_addr = ALIGN(64) + 0;	 


     /*boot code */
    .boot_code : ALIGN(512)
    {
_boot_vma = .;
        *(.boot_text)
        *(.boot_data)
        . = ALIGN (4) ;
    } > ram_boot AT>FLASH_LMA

    /* user variable and buf use in uram */
    .uram_data (NOLOAD):
    {
__uram_start = .;
        *(.uram_usb20fifo)
        *(.uram_comm)
        *(.uram_data)
    } > d_usb_ram
__uram_remian_addr = ALIGN(64) + 0;	 

    /* user variable and buf use in lram */
    .lram_data (NOLOAD) :
    {
__lram_start = .;
        *(.linebuf)
    } > d_line_ram   
__lram_remian_addr = ALIGN(64) + 0;	


	/* mp3 user code and ram overlay in uram and line_ram */
	.mp3_text : ALIGN(512)
    {
__mp3_text_start = .;
        *(.mp3_text)
		. = ALIGN (4);
    } > mp3_text AT>FLASH_LMA		
    .mp3_code : ALIGN(512)
    {
__mp3_code_start = .;
        *(.mp3_code)
		. = ALIGN (4);
    } > mp3_ram	AT>FLASH_LMA 
    .mp3_data (NOLOAD): 
    {
        *(.mp3_data)
        . = ALIGN (4);
    } > mp3_ram

    /* nes user code and ram overlay in uram and line_ram */
	.nes_com_text : ALIGN(512)
    {
__nes_text_start = .;
        *(.nes_com_text)
		. = ALIGN (4);
    } > nes_text AT>FLASH_LMA	
	/* user code and ram overlay in usb_ram */
	INCLUDE nes_mapper.ld

    .nes_code : ALIGN(512)
    {
__nes_code_start = .;
        *(.nes_code)
		. = ALIGN (4);
    } > nes_ram	AT>FLASH_LMA	
    .nes_data (NOLOAD): 
    {
__nes_data_start = .;
        *(.nes_data)
    __nes_data_init_start = .;
        *(.nes_data_init)
    __nes_data_init_end = .;
        . = ALIGN (4);
__nes_data_end = .;
    } > nes_ram	

    
    /* user code in psram */ 
    .on_psram_code : ALIGN(512)
    {
__psram_code_start = .;
        __stext = . ; 
        *(.maintxt)
    
        *(.psram_text)

        KEEP (*(.init))
        KEEP (*(.fini))
        . = ALIGN (4) ;
        PROVIDE(__ctbp = .);   
        *(.call_table_text)
        . = ALIGN(0x10) ;
        __etext = . ;

        /*将libc.a的代码明确放置到PSRAM*/
        PROVIDE(__libc_start = .);
        *libc.a:(.text*)
        *libc.a:(.rodata*)
        PROVIDE(__libc_end = .);
        . = ALIGN (4) ;

        /*将libgcc.a的代码明确放置到PSRAM*/
        PROVIDE(__libgcc_start = .);
        *libgcc.a:(.text*)
        *libgcc.a:(.rodata*)
        PROVIDE(__libgcc_end = .);

        . = ALIGN (4) ;
__psram_code_end = .;	
    } > i_psram AT>FLASH_LMA
    /* user data in psram */ 
	_on_psram_data_vma = ORIGIN(d_psram) + SIZEOF(.on_psram_code);
	.on_psram_data (_on_psram_data_vma) : 
    {
        . = ALIGN (4) ;
_psram_data_start = .;  
        __srodata = .;  
        *(.psram_code)      
      
        . = ALIGN(0x4) ;
        __sdata = . ;
        __data_start__ = . ;
        data_start = . ;
        *(.psram_data) 
        *(.got.plt)
        *(.got)
        *(.gnu.linkonce.r*)
        *(.data)
        *(.data*)
        *(.data1)
        *(.gnu.linkonce.d*)
        *(.data1)
        *(.gcc_except_table)
        *(.gcc_except_table*)
        __start_init_call = .;
        *(.initcall.init)
        __stop_init_call = .;
        __start_cmd = .;
        *(.bootloaddata.cmd)
        . = ALIGN(4) ;
        __stop_cmd = .;
        *(.sdata)
        *(.sdata.*)
        *(.sdata2.*)
        *(.gnu.linkonce.s.*)
        *(__libc_atexit)
        *(__libc_subinit)
        *(__libc_subfreeres)
        *(.note.ABI-tag)
        __edata = .;
        __data_end__ = .;
        . = ALIGN(0x4) ;
        __global_pointer$ = .;
        
        . = ALIGN(4) ;      
_psram_data_end = .; 
    } > d_psram AT>FLASH_LMA
    /* bss in psram */
    .bss ALIGN(4) (NOLOAD):  
    {
__bss_start = .;
        *(.dynsbss)
        *(.sbss)
        *(.sbss.*)
        *(.scommon)
        *(.dynbss)
        *(.bss)
        *(.bss.*)
        *(COMMON)
        *(._psram_buf_)	
    } > d_psram	
_psram_remian_addr = ALIGN(64) + 0;	 

     /* user code in flash */
    _on_flash_code_lma = ((LOADADDR(.on_psram_data) + SIZEOF(.on_psram_data) + 0x1FF) & 0xfffffe00);
	_on_flash_code_vma = ORIGIN(d_flash) + _on_flash_code_lma;
    .on_flash_code (_on_flash_code_vma) : ALIGN(512)
    {
        . = ALIGN(0x4) ;
        __stext = . ; 
        *(.text)     
        *(.text*)
        *(.text.*)
        *(.gnu.warning)
        *(.stub)
        *(.gnu.linkonce.t*)
        *(.glue_7t)
        *(.glue_7)
        *(.jcr)
        __etext = . ;

        . = ALIGN(0x4) ;    
        __srodata = .;        
        *(.rdata)
        *(.rdata*)
        *(.rdata1)
        *(.rdata.*)
        *(.rodata)
        *(.rodata1)
        *(.rodata*)
        *(.rodata.*)
        *(.rodata.str1.4)
        *(.srodata*)
        . = ALIGN(0x4) ;
        __ctor_start__ = .;
        KEEP (*(SORT(.ctors.*)))
        KEEP (*(.ctors))
        __ctor_end__ = .;
        KEEP (*(SORT(.dtors.*)))
        KEEP (*(.dtors))
        __dtor_end__ = .;
        . = ALIGN(0x4) ;
        __erodata = .;
        __rodata_end__ = .; 
        
        . = ALIGN(0x4) ;

    } > d_flash AT>FLASH_LMA

    .lcd_resource 0x00000000 : ALIGN(512)
	{
		*(.lcd_res.struct)
		*(.lcd_res*)
	} > exsdram AT>FLASH_LMA
    .lcd_alt_resource 0x00000000 : ALIGN(512)
	{
        *(.lcd_alt_res.struct)
		*(.lcd_alt_res*)
	} > exsdram AT>FLASH_LMA
    .sensor_resource 0x00000000: ALIGN(512)
    {
		*(.sensor_res.header)

		_res_sensor_header_item_start = .;
		*(.sensor_res.header.items)
		_res_sensor_header_item_end = .;

		*(.sensor_res.isp_tab)

		*(.sensor_res.struct)

		*(.sensor_res.init_tab)
	}> exsdram AT>FLASH_LMA
    .res_save 0x00000000 : ALIGN(4096)
    {
        *(.uvc_save_def_res)
        *(.uvc_save_res)
		. = ALIGN (4096);
    } > exsdram AT>FLASH_LMA
    .eh_frame (NOLOAD):
    {
        *(.eh_frame)
    } > exsdram

    /*************************** extern varial define *****************************************/
    /* flash base addr */
    _flash_base    = ORIGIN(d_flash);
    _psram_base    = ORIGIN(d_psram);
    _uram_base     = ORIGIN(d_usb_ram);
    /*boot area  psram init*/
    _boot_vma_or1k = _boot_vma &~0x40000000;
    _boot_code_len = ((SIZEOF(.boot_code) + 511) / 512);
    _boot_code_sec = (LOADADDR(.boot_code) / 512);



    /*start lba address for sram upload in SPI-FLASH */    
	_text_start_or1k = _sram_code_start &~0x40000000;
    _text_sec = (LOADADDR(.on_sram_code) / 512);
     /*code lba length */
    _text_len = (_sram_data_end - ORIGIN(d_ram_user) + 0x1ff) / 512;

    /* stack define in sram*/
    __stack_size     = 4096 + 1024;
    ASSERT(((ORIGIN(d_ram_user) + LENGTH(d_ram_user) - __sram_remian_addr) >= __stack_size),"No memroy for stack")
    /* sram remain */
    /*__sram_remian_addr*/
    __sram_remain_size = LENGTH(d_ram_user) - (__sram_remian_addr - ORIGIN(d_ram_user)) - __stack_size;

    /* uram remain */
    /*__uram_remian_addr*/
    __uram_remain_size = LENGTH(d_usb_ram) - (__uram_remian_addr - ORIGIN(d_usb_ram));

    /* lram remain */
    /*__lram_remian_addr*/
    __lram_remain_size = LENGTH(d_line_ram) - (__lram_remian_addr - ORIGIN(d_line_ram));

    /*start lba address for psram upload in SPI-FLASH */
	_psram_text_start = __psram_code_start;
    _psram_text_sec = (LOADADDR(.on_psram_code) / 512);
     /*code lba length */
    _psram_text_len = ((_psram_data_end - ORIGIN(d_psram) + 0x1ff) / 512);
    /* psram size check*/
    ASSERT( ((_psram_remian_addr -  ORIGIN(d_psram))  <  __psram_size),"No memroy for psram")
    
    __psram_remain_size = (ORIGIN(d_psram) + __psram_size - _psram_remian_addr);
    /* bss */
    /* __bss_start */
    __bss_end = _psram_remian_addr /*+ __psram_remain_size*/;

 

	/*addr of resource in spiflash,uint:byte*/
    _lcd_res_lma = LOADADDR(.lcd_resource);
	_lcd_res_size = SIZEOF(.lcd_resource);

    _lcd_alt_res_lma = LOADADDR(.lcd_alt_resource);
	_lcd_alt_res_size = SIZEOF(.lcd_alt_resource);

	_sensor_resource_start_addr = LOADADDR(.sensor_resource);
	_res_sensor_header_len = _res_sensor_header_item_end - _res_sensor_header_item_start;

    _res_save_start_addr = LOADADDR(.res_save);
	_res_save_len 	= SIZEOF(.res_save);

	__mp3_text_len = (SIZEOF(.mp3_text));
	__mp3_text_addr = (LOADADDR(.mp3_text));
		
	__mp3_code_len = (SIZEOF(.mp3_code));
	__mp3_code_addr = (LOADADDR(.mp3_code));

	__nes_text_len = (SIZEOF(.nes_com_text));
	__nes_text_addr = (LOADADDR(.nes_com_text));
		
	__nes_code_len = (SIZEOF(.nes_code));
	__nes_code_addr = (LOADADDR(.nes_code));    
}
PROVIDE(__stack = (ORIGIN(d_ram_user) + LENGTH(d_ram_user)) - 4);
